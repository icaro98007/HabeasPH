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

  // 2. Resolver / notificar / escalar a Comité de Convivencia con sello SHA-256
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

    const estadoRaw = String(payload.estado || "NOTIFICADO").toUpperCase();
    const estadosValidos = ["NOTIFICADO", "ESCALADO_COMITE", "CERRADO"];
    const nuevoEstado = estadosValidos.includes(estadoRaw) ? estadoRaw : "NOTIFICADO";

    const notificacionFinal = String(
      payload.borrador_notificacion_infractor || ticket.borrador_notificacion_infractor || ""
    ).trim();
    const analistaId = String(payload.analista_id || "ANALISTA_KPO_01");
    const fechaCierre = nuevoEstado === "CERRADO" ? new Date().toISOString() : ticket.fecha_cierre;
    const fechaEvento = new Date().toISOString();

    await env.DB.prepare(
      `UPDATE tickets_convivencia
       SET estado = ?,
           borrador_notificacion_infractor = ?,
           fecha_cierre = ?
       WHERE id = ?`
    )
      .bind(nuevoEstado, notificacionFinal, fechaCierre, ticket.id)
      .run();

    const hashSello = await sha256Hex(
      `${radicado}|${nuevoEstado}|${analistaId}|${notificacionFinal}|${fechaEvento}`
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
        "GESTION_CONVIVENCIA_HITL",
        JSON.stringify({
          modulo: "CONVIVENCIA",
          radicado,
          unidad_reportada: ticket.unidad_reportada || "ZONA_COMUN",
          categoria: ticket.categoria,
          severidad: ticket.severidad,
          decision_estado: nuevoEstado,
          denunciante_anonimizado: true,
          hash_sha256: hashSello,
          fecha_evento: fechaEvento,
        })
      )
      .run();

    return jsonResponse({
      ok: true,
      radicado,
      estado: nuevoEstado,
      hash_sha256: hashSello,
      fecha_evento: fechaEvento,
    });
  }

  return null;
}
