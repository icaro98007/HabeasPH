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

    await env.DB.prepare(
      `UPDATE tickets_parqueaderos
       SET estado = ?,
           fecha_cierre = ?,
           respuesta_final = ?
       WHERE id = ?`
    )
      .bind(nuevoEstado, fechaCierre, respuestaFinal, ticket.id)
      .run();

    if (nuevoEstado === "APROBADO" && ticket.tipo_tramite === "CAMBIO_PLACA" && ticket.placa_solicitada) {
      const placaNueva = String(ticket.placa_solicitada).trim().toUpperCase();
      await env.DB.prepare(
        `UPDATE parqueaderos_celdas
         SET placa_autorizada = ?,
             actualizado_en = ?
         WHERE titular_id = ? AND copropiedad_id = ?`
      )
        .bind(placaNueva, fechaCierre, ticket.titular_id, ticket.copropiedad_id)
        .run();

      const titularRow = await env.DB.prepare(
        `SELECT datos_almacenados FROM titulares WHERE id = ?`
      )
        .bind(ticket.titular_id)
        .first();

      if (titularRow) {
        let extra = {};
        try { extra = JSON.parse(titularRow.datos_almacenados || "{}"); } catch {}
        extra.placa_vehiculo = placaNueva;
        await env.DB.prepare(
          `UPDATE titulares SET datos_almacenados = ?, actualizado_en = ? WHERE id = ?`
        )
          .bind(JSON.stringify(extra), fechaCierre, ticket.titular_id)
          .run();
      }
    }

    const hashSello = await sha256Hex(
      `${radicado}|${nuevoEstado}|${analistaId}|${respuestaFinal}|${fechaCierre}`
    );

    await env.DB.prepare(
      `INSERT INTO auditoria_logs
        (ticket_id, copropiedad_id, actor_tipo, actor_id, accion, detalle)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        ticket.id,
        ticket.copropiedad_id,
        "ANALISTA",
        analistaId,
        "GESTION_PARQUEADERO_HITL",
        JSON.stringify({
          modulo: "PARQUEADEROS",
          radicado,
          unidad_inmobiliaria: ticket.unidad_inmobiliaria,
          tipo_tramite: ticket.tipo_tramite,
          placa_solicitada: ticket.placa_solicitada || null,
          decision: nuevoEstado,
          hash_sha256: hashSello,
          fecha_cierre: fechaCierre,
        })
      )
      .run();

    return jsonResponse({
      ok: true,
      radicado,
      estado: nuevoEstado,
      fecha_cierre: fechaCierre,
      hash_sha256: hashSello,
    });
  }

  return null;
}
