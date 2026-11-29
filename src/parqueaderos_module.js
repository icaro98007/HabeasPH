const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
    },
  });
}

async function sha256Hex(texto) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(texto)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function enviarCorreoParqueadero(env, { to, subject, text, html }) {
  if (!env?.RESEND_API_KEY) {
    return { enviado: false, to, motivo: "Falta configurar RESEND_API_KEY en Wrangler secrets" };
  }
  if (!to || !String(to).includes("@")) {
    return { enviado: false, motivo: "Destinatario sin correo válido" };
  }

  const from = env.EMAIL_FROM || "HabeasPH Parqueaderos <onboarding@resend.dev>";

  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [String(to).trim()],
        subject,
        text,
        html,
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return { enviado: false, to, motivo: data?.message || `Resend HTTP ${resp.status}` };
    }
    return { enviado: true, to, id: data?.id || null };
  } catch (err) {
    return { enviado: false, to, motivo: err?.message || String(err) };
  }
}

export async function handleParqueaderosRoutes(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/parqueaderos/estado" && request.method === "GET") {
    if (!env?.DB) {
      return jsonResponse({ ok: false, message: "D1 no vinculada" }, 500);
    }

    const { results: celdas } = await env.DB.prepare(
      `SELECT * FROM parqueaderos_celdas ORDER BY tipo_celda ASC, numero_celda ASC`
    ).all();

    const { results: tickets } = await env.DB.prepare(
      `SELECT
        tp.*,
        t.tiene_cartera_mora
      FROM tickets_parqueaderos tp
      LEFT JOIN titulares t ON t.id = tp.titular_id
      ORDER BY
        CASE tp.estado WHEN 'PENDIENTE' THEN 0 ELSE 1 END,
        datetime(tp.fecha_radicacion) DESC`
    ).all();

    return jsonResponse({
      ok: true,
      celdas: celdas || [],
      tickets: tickets || [],
    });
  }

  if (path === "/api/parqueaderos/resolver" && request.method === "POST") {
    if (!env?.DB) {
      return jsonResponse({ ok: false, message: "D1 no vinculada" }, 500);
    }

    const payload = await request.json().catch(() => null);
    if (!payload || !payload.radicado) {
      return jsonResponse({ ok: false, message: "Falta el campo radicado." }, 400);
    }

    const radicado = String(payload.radicado).trim();
    const ticket = await env.DB.prepare(
      `SELECT * FROM tickets_parqueaderos WHERE radicado = ?`
    )
      .bind(radicado)
      .first();

    if (!ticket) {
      return jsonResponse({ ok: false, message: `Radicado ${radicado} no encontrado.` }, 404);
    }

    if (["APROBADO", "RECHAZADO"].includes(ticket.estado)) {
      return jsonResponse(
        { ok: false, message: `El ticket ${radicado} ya fue cerrado (${ticket.estado}).` },
        409
      );
    }

    const decisionRaw = String(payload.decision || "APROBADO").toUpperCase();
    const nuevoEstado = decisionRaw === "RECHAZADO" ? "RECHAZADO" : "APROBADO";
    const respuestaFinal = String(payload.respuesta_final || "").trim();
    const analistaId = String(payload.analista_id || "ANALISTA_KPO_01");
    const fechaCierre = new Date().toISOString();

    const titularRow = ticket.titular_id
      ? await env.DB.prepare(
          `SELECT id, nombre_completo, correo, tiene_cartera_mora, datos_almacenados FROM titulares WHERE id = ?`
        )
          .bind(ticket.titular_id)
          .first()
      : null;

    const tipoTramite = String(ticket.tipo_tramite || "").toUpperCase();
    const tieneMora = Boolean(titularRow?.tiene_cartera_mora);

    // Restricción RPH: no aprobar asignación/sorteo/cambio de placa si el titular presenta cartera en mora
    if (
      nuevoEstado === "APROBADO" &&
      tieneMora &&
      ["SORTEO_COMUNAL", "ASIGNACION_CELDA", "CAMBIO_PLACA"].includes(tipoTramite)
    ) {
      return jsonResponse(
        {
          ok: false,
          code: "RESTRICCION_MORA_PARQUEADERO_RPH",
          message: `No se puede aprobar ${tipoTramite} para ${ticket.unidad_inmobiliaria}: el titular registra cartera en mora según el RPH. Ciérrelo como RECHAZADO.`,
        },
        400
      );
    }

    let celdaActualizada = null;
    let hashSello = "";
    let notificacion = { titular: { enviado: false }, porteria: { enviado: false, omitido: true } };

    try {
      await env.DB.prepare(
        `UPDATE tickets_parqueaderos
         SET estado = ?,
             fecha_cierre = ?,
             respuesta_final = ?
         WHERE id = ?`
      )
        .bind(nuevoEstado, fechaCierre, respuestaFinal, ticket.id)
        .run();

      const placaNueva = ticket.placa_solicitada
        ? String(ticket.placa_solicitada).trim().toUpperCase()
        : null;

      if (nuevoEstado === "APROBADO") {
        if (tipoTramite === "CAMBIO_PLACA" && placaNueva) {
          await env.DB.prepare(
            `UPDATE parqueaderos_celdas
             SET placa_autorizada = ?,
                 actualizado_en = ?
             WHERE (titular_id = ? OR unidad_inmobiliaria = ?)
               AND copropiedad_id = ?`
          )
            .bind(
              placaNueva,
              fechaCierre,
              ticket.titular_id,
              ticket.unidad_inmobiliaria,
              ticket.copropiedad_id
            )
            .run();

          celdaActualizada = await env.DB.prepare(
            `SELECT numero_celda, tipo_celda, estado_celda, placa_autorizada FROM parqueaderos_celdas
             WHERE (titular_id = ? OR unidad_inmobiliaria = ?) AND copropiedad_id = ? LIMIT 1`
          )
            .bind(ticket.titular_id, ticket.unidad_inmobiliaria, ticket.copropiedad_id)
            .first();

          if (titularRow) {
            let extra = {};
            try {
              extra = JSON.parse(titularRow.datos_almacenados || "{}");
            } catch {}
            extra.placa_vehiculo = placaNueva;
            await env.DB.prepare(
              `UPDATE titulares SET datos_almacenados = ?, actualizado_en = ? WHERE id = ?`
            )
              .bind(JSON.stringify(extra), fechaCierre, ticket.titular_id)
              .run();
          }
        } else if (["SORTEO_COMUNAL", "ASIGNACION_CELDA"].includes(tipoTramite)) {
          const celdaLibre = await env.DB.prepare(
            `SELECT id, numero_celda FROM parqueaderos_celdas
             WHERE copropiedad_id = ?
               AND estado_celda = 'DISPONIBLE'
               AND tipo_celda != 'VISITANTE'
             ORDER BY numero_celda ASC
             LIMIT 1`
          )
            .bind(ticket.copropiedad_id)
            .first();

          if (celdaLibre) {
            await env.DB.prepare(
              `UPDATE parqueaderos_celdas
               SET estado_celda = 'ASIGNADO',
                   titular_id = ?,
                   unidad_inmobiliaria = ?,
                   placa_autorizada = COALESCE(?, placa_autorizada),
                   actualizado_en = ?
               WHERE id = ?`
            )
              .bind(
                ticket.titular_id,
                ticket.unidad_inmobiliaria,
                placaNueva,
                fechaCierre,
                celdaLibre.id
              )
              .run();

            celdaActualizada = {
              numero_celda: celdaLibre.numero_celda,
              estado_celda: "ASIGNADO",
              placa_autorizada: placaNueva,
            };
          }
        } else if (tipoTramite === "VISITANTE") {
          const celdaVisitante = await env.DB.prepare(
            `SELECT id, numero_celda FROM parqueaderos_celdas
             WHERE copropiedad_id = ?
               AND tipo_celda = 'VISITANTE'
               AND estado_celda = 'DISPONIBLE'
             ORDER BY numero_celda ASC
             LIMIT 1`
          )
            .bind(ticket.copropiedad_id)
            .first();

          if (celdaVisitante) {
            await env.DB.prepare(
              `UPDATE parqueaderos_celdas
               SET estado_celda = 'OCUPADO_VISITANTE',
                   unidad_inmobiliaria = ?,
                   placa_autorizada = ?,
                   actualizado_en = ?
               WHERE id = ?`
            )
              .bind(
                ticket.unidad_inmobiliaria,
                placaNueva || "VISITANTE",
                fechaCierre,
                celdaVisitante.id
              )
              .run();

            celdaActualizada = {
              numero_celda: celdaVisitante.numero_celda,
              estado_celda: "OCUPADO_VISITANTE",
              placa_autorizada: placaNueva,
            };
          }
        }
      }

      hashSello = await sha256Hex(
        `${radicado}|${nuevoEstado}|${analistaId}|${respuestaFinal}|${fechaCierre}`
      );
      const codigoVerificacion = `HPH-${hashSello.slice(0, 10).toUpperCase()}`;

      const htmlNotif = `
        <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 680px;">
          <div style="background: #09253b; color: #f8fafc; padding: 14px 18px; border-radius: 8px 8px 0 0;">
            <div style="font-size: 15px; font-weight: bold;">HabeasPH · Gestión de Parqueaderos PH</div>
            <div style="font-size: 12px; color: #cbd5e1;">Trámite ${escapeHtml(tipoTramite)} · Estado: ${escapeHtml(nuevoEstado)}</div>
          </div>
          <div style="border: 1px solid #cbd5e1; border-top: none; border-radius: 0 0 8px 8px; padding: 16px;">
            <p style="margin-top:0;"><strong>Radicado:</strong> ${escapeHtml(radicado)} · <strong>Unidad:</strong> ${escapeHtml(ticket.unidad_inmobiliaria)}</p>
            ${placaNueva ? `<p><strong>Placa:</strong> ${escapeHtml(placaNueva)}</p>` : ""}
            ${celdaActualizada ? `<p><strong>Celda Actualizada:</strong> ${escapeHtml(celdaActualizada.numero_celda)} (${escapeHtml(celdaActualizada.estado_celda)})</p>` : ""}
            <div style="background:#f8fafc; border-left:4px solid #0d8a6a; padding:12px 14px; white-space:pre-wrap; font-size:13px;">${escapeHtml(respuestaFinal)}</div>
            <p style="font-size:11px; color:#64748b; margin-top:14px; margin-bottom:0;">
              Sello SHA-256: ${escapeHtml(hashSello)} · Código ${escapeHtml(codigoVerificacion)}
            </p>
          </div>
        </div>
      `;

      if (titularRow?.correo) {
        notificacion.titular = await enviarCorreoParqueadero(env, {
          to: titularRow.correo,
          subject: `[HabeasPH · ${radicado}] Parqueaderos (${nuevoEstado}) · ${ticket.unidad_inmobiliaria}`,
          text: `Trámite ${tipoTramite} (${nuevoEstado}) - Unidad ${ticket.unidad_inmobiliaria}\n\n${respuestaFinal}\n\nVerificación: ${codigoVerificacion}`,
          html: htmlNotif,
        });
      }

      if (nuevoEstado === "APROBADO") {
        const correoPorteria = env?.PORTERIA_EMAIL || "hge1232009@gmail.com";
        notificacion.porteria = await enviarCorreoParqueadero(env, {
          to: correoPorteria,
          subject: `[PORTERÍA · PARQUEADERO ${codigoVerificacion}] ${ticket.unidad_inmobiliaria} · ${tipoTramite}`,
          text: `ACTUALIZACIÓN DE CONTROL VEHICULAR EN PORTERÍA\nUnidad: ${ticket.unidad_inmobiliaria}\nTrámite: ${tipoTramite}\nPlaca: ${placaNueva || "N/A"}\nCelda: ${celdaActualizada?.numero_celda || "Asignada"}\n\n${respuestaFinal}`,
          html: htmlNotif,
        });
      }

      // ticket_id en NULL para respetar FK hacia tickets_arco(id)
      await env.DB.prepare(
        `INSERT INTO auditoria_logs
          (ticket_id, copropiedad_id, actor_tipo, actor_id, accion, detalle)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
        .bind(
          null,
          ticket.copropiedad_id,
          "ANALISTA",
          analistaId,
          "GESTION_PARQUEADERO_HITL",
          JSON.stringify({
            modulo: "PARQUEADEROS",
            ticket_id_parqueadero: ticket.id,
            radicado,
            unidad_inmobiliaria: ticket.unidad_inmobiliaria,
            tipo_tramite: tipoTramite,
            placa_solicitada: placaNueva,
            celda_actualizada: celdaActualizada,
            decision: nuevoEstado,
            notificacion,
            hash_sha256: hashSello,
            fecha_cierre: fechaCierre,
          })
        )
        .run();
    } catch (err) {
      return jsonResponse(
        { ok: false, message: `Error SQL/D1 en parqueaderos: ${err?.message || String(err)}` },
        500
      );
    }

    return jsonResponse({
      ok: true,
      radicado,
      estado: nuevoEstado,
      celda_actualizada: celdaActualizada,
      notificacion,
      fecha_cierre: fechaCierre,
      hash_sha256: hashSello,
    });
  }

  return null;
}