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

function detectarFugaPiiDenunciante(textoNotificacion, denunciante = {}) {
  const textoNorm = String(textoNotificacion || "").toLowerCase();
  const hallazgos = [];

  if (denunciante?.nombre_completo) {
    const partes = String(denunciante.nombre_completo)
      .trim()
      .split(/\s+/)
      .filter((p) => p.length >= 4);
    for (const parte of partes) {
      if (textoNorm.includes(parte.toLowerCase())) {
        hallazgos.push(`nombre del denunciante (${parte})`);
        break;
      }
    }
  }

  if (denunciante?.numero_documento && String(denunciante.numero_documento).length >= 5) {
    if (textoNorm.includes(String(denunciante.numero_documento).toLowerCase())) {
      hallazgos.push("documento del denunciante");
    }
  }

  if (denunciante?.unidad_inmobiliaria && String(denunciante.unidad_inmobiliaria).length >= 4) {
    if (textoNorm.includes(String(denunciante.unidad_inmobiliaria).toLowerCase())) {
      hallazgos.push(`unidad del denunciante (${denunciante.unidad_inmobiliaria})`);
    }
  }

  if (denunciante?.correo && textoNorm.includes(String(denunciante.correo).toLowerCase())) {
    hallazgos.push("correo del denunciante");
  }

  return hallazgos;
}

async function enviarCorreoConvivencia(env, { to, subject, text, html }) {
  if (!env?.RESEND_API_KEY) {
    return { enviado: false, to, motivo: "Falta configurar RESEND_API_KEY en Wrangler secrets" };
  }
  if (!to || !String(to).includes("@")) {
    return { enviado: false, motivo: "Destinatario sin correo válido" };
  }

  const from = env.EMAIL_FROM || "HabeasPH Convivencia <onboarding@resend.dev>";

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

export async function handleConvivenciaRoutes(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  // 1. Listar casos de PQR y Convivencia (sin exponer identidad del denunciante)
  if (path === "/api/convivencia/tickets" && request.method === "GET") {
    if (!env?.DB) {
      return jsonResponse({ ok: false, message: "D1 no vinculada" }, 500);
    }

    const { results } = await env.DB.prepare(
      `SELECT
        id,
        radicado,
        copropiedad_id,
        unidad_reportada,
        categoria,
        severidad,
        articulo_rph_citado,
        descripcion_hechos,
        borrador_notificacion_infractor,
        borrador_respuesta_denunciante,
        estado,
        fecha_radicacion,
        fecha_limite_sla,
        fecha_cierre
      FROM tickets_convivencia
      ORDER BY
        CASE estado WHEN 'PENDIENTE' THEN 0 ELSE 1 END,
        CASE severidad
          WHEN 'URGENTE' THEN 0
          WHEN 'ALTA' THEN 1
          WHEN 'MEDIA' THEN 2
          ELSE 3
        END,
        datetime(fecha_radicacion) DESC`
    ).all();

    return jsonResponse({ ok: true, tickets: results || [] });
  }

  // 2. Resolver / notificar / escalar a Comité de Convivencia con guardrail Zero-PII y sello SHA-256
  if (path === "/api/convivencia/resolver" && request.method === "POST") {
    if (!env?.DB) {
      return jsonResponse({ ok: false, message: "D1 no vinculada" }, 500);
    }

    const payload = await request.json().catch(() => null);
    if (!payload || !payload.radicado) {
      return jsonResponse({ ok: false, message: "Falta el campo radicado." }, 400);
    }

    const radicado = String(payload.radicado).trim();
    const ticket = await env.DB.prepare(
      `SELECT * FROM tickets_convivencia WHERE radicado = ?`
    )
      .bind(radicado)
      .first();

    if (!ticket) {
      return jsonResponse({ ok: false, message: `Radicado ${radicado} no encontrado.` }, 404);
    }

    if (ticket.estado === "CERRADO") {
      return jsonResponse(
        { ok: false, message: `El caso ${radicado} ya se encuentra en estado CERRADO.` },
        409
      );
    }

    const estadoRaw = String(payload.estado || "NOTIFICADO").toUpperCase();
    const estadosValidos = ["NOTIFICADO", "ESCALADO_COMITE", "CERRADO"];
    const nuevoEstado = estadosValidos.includes(estadoRaw) ? estadoRaw : "NOTIFICADO";

    const notificacionFinal = String(
      payload.borrador_notificacion_infractor || ticket.borrador_notificacion_infractor || ""
    ).trim();

    if (!notificacionFinal) {
      return jsonResponse(
        { ok: false, message: "Debe redactar el contenido de la notificación o gestión antes de registrar." },
        400
      );
    }

    const analistaId = String(payload.analista_id || "ANALISTA_KPO_01");
    const fechaEvento = new Date().toISOString();
    const fechaCierre = ["CERRADO", "ESCALADO_COMITE"].includes(nuevoEstado)
      ? fechaEvento
      : ticket.fecha_cierre;

    // Verificar si existe denunciante_id para aplicar guardrail anti-revelación de identidad
    const denuncianteId = ticket.denunciante_id || ticket.titular_denunciante_id || null;
    let denunciante = null;
    if (denuncianteId) {
      try {
        denunciante = await env.DB.prepare(
          `SELECT nombre_completo, numero_documento, unidad_inmobiliaria, correo FROM titulares WHERE id = ?`
        )
          .bind(denuncianteId)
          .first();
      } catch {
        denunciante = null;
      }
    }

    if (denunciante) {
      const fugas = detectarFugaPiiDenunciante(notificacionFinal, denunciante);
      if (fugas.length > 0) {
        return jsonResponse(
          {
            ok: false,
            code: "FUGA_PII_DENUNCIANTE",
            message: `Bloqueado por Ley 1581 / Ley 675: el texto dirigido a la unidad reportada incluye datos que identifican al denunciante (${fugas.join(", ")}). Elimínelos para mantener el anonimato.`,
          },
          400
        );
      }
    }

    let hashSello = "";
    let notificacionEmail = { infractor: { enviado: false, omitido: true } };

    try {
      hashSello = await sha256Hex(
        `${radicado}|${nuevoEstado}|${analistaId}|${notificacionFinal}|${fechaEvento}`
      );
      const codigoVerificacion = `HPH-${hashSello.slice(0, 10).toUpperCase()}`;

      await env.DB.prepare(
        `UPDATE tickets_convivencia
         SET estado = ?,
             borrador_notificacion_infractor = ?,
             fecha_cierre = ?
         WHERE id = ?`
      )
        .bind(nuevoEstado, notificacionFinal, fechaCierre, ticket.id)
        .run();

      // Si se notifica o escala a comité y hay unidad reportada, enviar comunicado neutral al titular de esa unidad
      if (["NOTIFICADO", "ESCALADO_COMITE"].includes(nuevoEstado) && ticket.unidad_reportada) {
        const titularReportado = await env.DB.prepare(
          `SELECT correo FROM titulares WHERE unidad_inmobiliaria = ? AND copropiedad_id = ? LIMIT 1`
        )
          .bind(ticket.unidad_reportada, ticket.copropiedad_id)
          .first()
          .catch(() => null);

        if (titularReportado?.correo) {
          const tituloDoc =
            nuevoEstado === "ESCALADO_COMITE"
              ? "CITACIÓN / REMISIÓN A COMITÉ DE CONVIVENCIA · ART. 58 LEY 675 DE 2001"
              : "LLAMADO PREVENTIVO DE CONVIVENCIA · LEY 675 DE 2001";

          const htmlComunicado = `
            <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 680px;">
              <div style="background: #09253b; color: #f8fafc; padding: 14px 18px; border-radius: 8px 8px 0 0;">
                <div style="font-size: 15px; font-weight: bold;">HabeasPH · Gestión de Convivencia PH</div>
                <div style="font-size: 12px; color: #cbd5e1;">${escapeHtml(tituloDoc)}</div>
              </div>
              <div style="border: 1px solid #cbd5e1; border-top: none; border-radius: 0 0 8px 8px; padding: 16px;">
                <p style="margin-top:0;"><strong>Radicado:</strong> ${escapeHtml(radicado)} · <strong>Unidad:</strong> ${escapeHtml(ticket.unidad_reportada)}</p>
                <p><strong>Categoría:</strong> ${escapeHtml(ticket.categoria)} · <strong>Norma RPH:</strong> ${escapeHtml(ticket.articulo_rph_citado || "Reglamento de Propiedad Horizontal")}</p>
                <div style="background:#f8fafc; border-left:4px solid #0d8a6a; padding:12px 14px; white-space:pre-wrap; font-size:13px;">${escapeHtml(notificacionFinal)}</div>
                <p style="font-size:11px; color:#64748b; margin-top:14px; margin-bottom:0;">
                  Comunicado emitido bajo reserva de identidad del reportante (Ley 1581 de 2012) · Verificación ${escapeHtml(codigoVerificacion)}
                </p>
              </div>
            </div>
          `;

          notificacionEmail.infractor = await enviarCorreoConvivencia(env, {
            to: titularReportado.correo,
            subject: `[HabeasPH · ${radicado}] ${tituloDoc} · ${ticket.unidad_reportada}`,
            text: `${tituloDoc}\nRadicado: ${radicado} | Unidad: ${ticket.unidad_reportada}\n\n${notificacionFinal}\n\nVerificación: ${codigoVerificacion}`,
            html: htmlComunicado,
          });
        }
      }

      // Importante: ticket_id va en NULL para respetar la FK hacia tickets_arco(id)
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
          "GESTION_CONVIVENCIA_HITL",
          JSON.stringify({
            modulo: "CONVIVENCIA",
            ticket_id_convivencia: ticket.id,
            radicado,
            unidad_reportada: ticket.unidad_reportada || "ZONA_COMUN",
            categoria: ticket.categoria,
            severidad: ticket.severidad,
            decision_estado: nuevoEstado,
            denunciante_anonimizado: true,
            notificacion_email: notificacionEmail,
            hash_sha256: hashSello,
            codigo_verificacion: `HPH-${hashSello.slice(0, 10).toUpperCase()}`,
            fecha_evento: fechaEvento,
          })
        )
        .run();
    } catch (err) {
      return jsonResponse(
        { ok: false, message: `Error SQL/D1 en convivencia: ${err?.message || String(err)}` },
        500
      );
    }

    return jsonResponse({
      ok: true,
      radicado,
      estado: nuevoEstado,
      hash_sha256: hashSello,
      notificacion: notificacionEmail,
      fecha_evento: fechaEvento,
    });
  }

  return null;
}