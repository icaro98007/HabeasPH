import { handleCarteraRoutes } from "./cartera_module.js";
import { handleConvivenciaRoutes } from "./convivencia_module.js";
import { handleParqueaderosRoutes } from "./parqueaderos_module.js";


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

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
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

function calcularSemaforoSLA(fechaLimiteIso) {
  if (!fechaLimiteIso) {
    return { horas_restantes: 72, semaforo_sla: "EN_TIEMPO" };
  }
  const limite = new Date(fechaLimiteIso).getTime();
  if (Number.isNaN(limite)) {
    return { horas_restantes: 72, semaforo_sla: "EN_TIEMPO" };
  }
  const diffHoras = Number(((limite - Date.now()) / (1000 * 60 * 60)).toFixed(1));
  let semaforo_sla = "EN_TIEMPO";
  if (diffHoras <= 0) {
    semaforo_sla = "VENCIDO";
  } else if (diffHoras <= 48) {
    semaforo_sla = "CRITICO_48H";
  }
  return { horas_restantes: diffHoras, semaforo_sla };
}

function parseJsonSafe(raw, fallback) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function registrarAuditoria(env, {
  ticketId = null,
  copropiedadId = null,
  actorTipo = "ANALISTA",
  actorId = "ANALISTA_KPO_01",
  accion,
  detalle = {},
}) {
  if (!env?.DB) return;

  const ts = new Date().toISOString();
  const detalleConSello = {
    ...detalle,
    timestamp_utc: ts,
    hash_sha256: await sha256Hex(
      `${ticketId ?? ""}|${copropiedadId ?? ""}|${actorId}|${accion}|${JSON.stringify(detalle)}|${ts}`
    ),
  };

  await env.DB.prepare(
    `INSERT INTO auditoria_logs
      (ticket_id, copropiedad_id, actor_tipo, actor_id, accion, detalle)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      ticketId,
      copropiedadId,
      actorTipo,
      actorId,
      accion,
      JSON.stringify(detalleConSello)
    )
    .run();
}

async function handleGetPendientes(env) {
  if (!env?.DB) {
    return jsonResponse({ tickets: [], warning: "Base de datos D1 no vinculada" });
  }

  const { results } = await env.DB.prepare(
    `SELECT
      t.id,
      t.radicado,
      t.copropiedad_id,
      t.titular_id,
      t.canal_origen,
      t.telefono_solicitante,
      t.tipo_solicitud,
      t.descripcion_solicitud,
      t.estado,
      t.fecha_radicacion,
      t.fecha_limite_sla,
      t.fecha_cierre,
      t.respuesta_final,
      p.tipo_documento,
      p.numero_documento,
      p.nombre_completo,
      p.unidad_inmobiliaria,
      p.calidad,
      p.correo,
      p.telefono_whatsapp,
      p.tiene_cartera_mora,
      p.datos_almacenados,
      p.estado_dato,
      p.foto_url,
      p.actualizado_en
    FROM tickets_arco t
    LEFT JOIN titulares p ON p.id = t.titular_id
    ORDER BY datetime(t.fecha_limite_sla) ASC`
  ).all();

  const ticketsFormateados = (results || []).map((row) => {
    const extra = parseJsonSafe(row.datos_almacenados, {});
    const sla = calcularSemaforoSLA(row.fecha_limite_sla);

    const datosTitular = row.titular_id
      ? {
          id: row.titular_id,
          nombre_completo: row.nombre_completo,
          tipo_documento: row.tipo_documento,
          numero_documento: row.numero_documento,
          unidad_inmobiliaria: row.unidad_inmobiliaria,
          calidad: row.calidad,
          correo_respuesta: row.correo,
          telefono: row.telefono_whatsapp,
          tiene_cartera_mora: Boolean(row.tiene_cartera_mora),
          estado: row.estado_dato,
          foto_url: row.foto_url || "",
          fecha_registro: row.actualizado_en,
          extra,
        }
      : null;

    return {
      radicado: row.radicado,
      tipo_solicitud: row.tipo_solicitud,
      canal_origen: row.canal_origen || "WHATSAPP",
      contacto_respuesta: row.correo || row.telefono_solicitante || "",
      descripcion: row.descripcion_solicitud,
      peticion_completa: row.descripcion_solicitud,
      datos_titular: datosTitular,
      estado: row.estado,
      respuesta_final: row.respuesta_final || "",
      horas_restantes: sla.horas_restantes,
      semaforo_sla: sla.semaforo_sla,
    };
  });

  return jsonResponse({ tickets: ticketsFormateados });
}

async function handleGetTitulares(env) {
  if (!env?.DB) {
    return jsonResponse({ titulares: [], warning: "Base de datos D1 no vinculada" });
  }

  const { results } = await env.DB.prepare(
    `SELECT
      t.id,
      t.copropiedad_id,
      c.nombre AS copropiedad_nombre,
      t.tipo_documento,
      t.numero_documento,
      t.nombre_completo,
      t.unidad_inmobiliaria,
      t.calidad,
      t.correo,
      t.telefono_whatsapp,
      t.tiene_cartera_mora,
      t.datos_almacenados,
      t.estado_dato,
      t.foto_url,
      t.actualizado_en,
      (SELECT estado FROM autorizaciones a WHERE a.titular_id = t.id ORDER BY rowid DESC LIMIT 1) AS estado_autorizacion
    FROM titulares t
    LEFT JOIN copropiedades c ON c.id = t.copropiedad_id
    ORDER BY t.unidad_inmobiliaria ASC, t.nombre_completo ASC`
  ).all();

  const titularesFormateados = (results || []).map((row) => ({
    id: row.id,
    copropiedad: row.copropiedad_nombre || "Copropiedad Principal",
    tipo_documento: row.tipo_documento,
    numero_documento: row.numero_documento,
    nombre_completo: row.nombre_completo,
    unidad_inmobiliaria: row.unidad_inmobiliaria || "Sin unidad",
    calidad: row.calidad || "PROPIETARIO",
    correo: row.correo || "Sin correo",
    telefono: row.telefono_whatsapp,
    tiene_cartera_mora: Boolean(row.tiene_cartera_mora),
    estado_dato: row.estado_dato,
    estado_autorizacion: row.estado_autorizacion || "VIGENTE",
    foto_url: row.foto_url || "",
    actualizado_en: row.actualizado_en,
    extra: parseJsonSafe(row.datos_almacenados, {}),
  }));

  return jsonResponse({ titulares: titularesFormateados });
}

async function mutarTitularEnDB(env, ticket, payload) {
  if (!ticket.titular_id) {
    return null;
  }

  const titular = await env.DB.prepare(
    `SELECT * FROM titulares WHERE id = ?`
  )
    .bind(ticket.titular_id)
    .first();

  if (!titular) return null;

  const extra = parseJsonSafe(titular.datos_almacenados, {});
  const accionBD = payload.accion_bd || "NINGUNA";
  let nuevoTelefono = titular.telefono_whatsapp;
  let nuevoCorreo = titular.correo;
  let nuevoEstadoDato = titular.estado_dato;
  let nuevaMora = titular.tiene_cartera_mora;

  if (accionBD === "RECTIFICAR_DATOS") {
    if (payload.nuevo_telefono) {
      nuevoTelefono = payload.nuevo_telefono;
      extra.telefono = payload.nuevo_telefono;
    }
    if (payload.nueva_placa) {
      extra.placa_vehiculo = payload.nueva_placa;
    }
    if (payload.nuevo_correo) {
      nuevoCorreo = payload.nuevo_correo;
    }
    if (typeof payload.tiene_cartera_mora === "boolean") {
      nuevaMora = payload.tiene_cartera_mora ? 1 : 0;
    }
  } else if (accionBD === "SUPRIMIR_SECUNDARIOS") {
    extra.biometria_porteria = false;
    delete extra.placa_vehiculo;
    extra.difusion_comercial = false;
  } else if (accionBD === "REVOCAR_AUTORIZACION") {
    extra.autorizacion_comunicaciones = false;
    await env.DB.prepare(
      `UPDATE autorizaciones SET estado = 'REVOCADA' WHERE titular_id = ?`
    )
      .bind(titular.id)
      .run();
  } else if (accionBD === "SUPRIMIR_TITULAR") {
    if (titular.tiene_cartera_mora) {
      throw new Error(
        "No se puede suprimir totalmente un titular con cartera/mora o deber legal vigente (Ley 675 / Ley 1581)."
      );
    }
    nuevoEstadoDato = "SUPRIMIDO";
    extra.biometria_porteria = false;
    delete extra.placa_vehiculo;
  }

  const ahora = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE titulares
     SET telefono_whatsapp = ?,
         correo = ?,
         tiene_cartera_mora = ?,
         datos_almacenados = ?,
         estado_dato = ?,
         actualizado_en = ?
     WHERE id = ?`
  )
    .bind(
      nuevoTelefono,
      nuevoCorreo,
      nuevaMora,
      JSON.stringify(extra),
      nuevoEstadoDato,
      ahora,
      titular.id
    )
    .run();

  await registrarAuditoria(env, {
    ticketId: ticket.id,
    copropiedadId: ticket.copropiedad_id,
    actorTipo: payload.actor_tipo || "ANALISTA",
    actorId: payload.analista_id || "ANALISTA_KPO_01",
    accion: `MUTACION_TITULAR_${accionBD}`,
    detalle: {
      radicado: ticket.radicado,
      titular_id: titular.id,
      accion_bd: accionBD,
      estado_dato: nuevoEstadoDato,
    },
  });

  const actualizado = await env.DB.prepare(
    `SELECT * FROM titulares WHERE id = ?`
  )
    .bind(titular.id)
    .first();

  return {
    id: actualizado.id,
    nombre_completo: actualizado.nombre_completo,
    tipo_documento: actualizado.tipo_documento,
    numero_documento: actualizado.numero_documento,
    unidad_inmobiliaria: actualizado.unidad_inmobiliaria,
    calidad: actualizado.calidad,
    correo_respuesta: actualizado.correo,
    telefono: actualizado.telefono_whatsapp,
    tiene_cartera_mora: Boolean(actualizado.tiene_cartera_mora),
    estado: actualizado.estado_dato,
    foto_url: actualizado.foto_url || "",
    fecha_registro: actualizado.actualizado_en,
    extra: parseJsonSafe(actualizado.datos_almacenados, {}),
  };
}

async function enviarCorreoNotificacion(env, { destinatario, radicado, decision, respuestaFinal }) {
  if (!env.RESEND_API_KEY) {
    return { enviado: false, motivo: "Falta configurar RESEND_API_KEY en Wrangler secrets" };
  }
  if (!destinatario || !destinatario.includes("@")) {
    return { enviado: false, motivo: "El titular no tiene un correo electrónico válido" };
  }

  const remitente = env.EMAIL_FROM || "HabeasPH Notificaciones <onboarding@resend.dev>";
  const asunto = `[HabeasPH] Respuesta a su solicitud ARCO · Radicado ${radicado}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #09253b; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden;">
      <div style="background: #09253b; color: #ffffff; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Habeas<span style="color: #0d8a6a;">PH</span> · Gestión Derechos ARCO</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #cbd5e1;">Ley 1581 de 2012 &amp; Ley 675 de 2001</p>
      </div>
      <div style="padding: 24px;">
        <p style="margin-top: 0;">Cordial saludo,</p>
        <p>Le informamos que su solicitud registrada bajo el radicado <strong>${escapeHtml(radicado)}</strong> ha sido gestionada con estado: <strong>${escapeHtml(decision)}</strong>.</p>
        <div style="background: #f8fafc; border-left: 4px solid #0d8a6a; padding: 14px 16px; margin: 18px 0; white-space: pre-wrap; font-size: 14px; color: #1e293b;">${escapeHtml(respuestaFinal)}</div>
        <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">Esta respuesta queda trazada en la bitácora de auditoría de la copropiedad.</p>
      </div>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: remitente,
      to: [destinatario],
      subject: asunto,
      html,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { enviado: false, status: res.status, error: data };
  }
  return { enviado: true, id: data.id, destinatario };
}

async function handleResolverTicket(request, env) {
  if (!env?.DB) {
    return jsonResponse({ ok: false, message: "Base de datos D1 no vinculada." }, 500);
  }

  const payload = await request.json().catch(() => null);
  if (!payload || !payload.radicado) {
    return jsonResponse({ ok: false, message: "Falta el campo radicado." }, 400);
  }

  const radicado = String(payload.radicado).trim();
  const ticket = await env.DB.prepare(
    `SELECT * FROM tickets_arco WHERE radicado = ?`
  )
    .bind(radicado)
    .first();

  if (!ticket) {
    return jsonResponse(
      {
        status: "ERROR_TICKET_NO_ENCONTRADO_O_YA_CERRADO",
        message: `No se encontró el ticket con radicado ${radicado}.`,
      },
      404
    );
  }

  const modo = payload.modo_operacion || "RESOLVER_Y_NOTIFICAR";

  if (modo !== "APLICAR_BD_TITULAR" && ["RESUELTO", "RECHAZADO_LEGAL"].includes(ticket.estado)) {
    return jsonResponse(
      {
        ok: false,
        status: "TICKET_YA_CERRADO",
        message: `El ticket ${radicado} ya se encuentra en estado ${ticket.estado}.`,
      },
      409
    );
  }

  try {
    if (modo === "APLICAR_BD_TITULAR") {
      const datosTitularActualizados = await mutarTitularEnDB(env, ticket, payload);
      return jsonResponse({
        ok: true,
        status: "DATOS_ACTUALIZADOS",
        radicado,
        datos_titular: datosTitularActualizados,
      });
    }

    let datosTitularFinal = null;
    if (payload.accion_bd && payload.accion_bd !== "NINGUNA") {
      datosTitularFinal = await mutarTitularEnDB(env, ticket, payload);
    }

    const decisionRaw = String(payload.decision || "RESUELTO").toUpperCase();
    const nuevoEstadoTicket =
      decisionRaw === "RECHAZADO" || decisionRaw === "RECHAZADO_LEGAL"
        ? "RECHAZADO_LEGAL"
        : "RESUELTO";

    const fechaCierre = new Date().toISOString();
    const respuestaFinal = String(payload.respuesta_final || "").trim();

    await env.DB.prepare(
      `UPDATE tickets_arco
       SET estado = ?,
           fecha_cierre = ?,
           respuesta_final = ?
       WHERE id = ?`
    )
      .bind(nuevoEstadoTicket, fechaCierre, respuestaFinal, ticket.id)
      .run();

    const titularRow = ticket.titular_id
      ? await env.DB.prepare(`SELECT correo FROM titulares WHERE id = ?`).bind(ticket.titular_id).first()
      : null;

    const canalElegido = String(payload.canal_notificacion || "AUTO").toUpperCase();
    const debeEnviarEmail =
      canalElegido === "EMAIL" ||
      (canalElegido === "AUTO" && String(ticket.canal_origen || "").toUpperCase() === "EMAIL");

    let resultadoNotificacion = { enviado: false, canal: canalElegido };

    if (debeEnviarEmail) {
      resultadoNotificacion = await enviarCorreoNotificacion(env, {
        destinatario: titularRow?.correo || "",
        radicado,
        decision: nuevoEstadoTicket,
        respuestaFinal,
      });
    }

    await registrarAuditoria(env, {
      ticketId: ticket.id,
      copropiedadId: ticket.copropiedad_id,
      actorTipo: payload.actor_tipo || "ANALISTA",
      actorId: payload.analista_id || "ANALISTA_KPO_01",
      accion: "CIERRE_TICKET_HITL",
      detalle: {
        radicado,
        decision: nuevoEstadoTicket,
        canal_notificacion: canalElegido,
        whatsapp_destino: payload.whatsapp_destino || "",
        notificacion: resultadoNotificacion,
        respuesta_final: respuestaFinal,
      },
    });

    return jsonResponse({
      ok: true,
      status: nuevoEstadoTicket,
      radicado,
      fecha_cierre: fechaCierre,
      notificacion: resultadoNotificacion,
      datos_titular: datosTitularFinal,
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        status: "ERROR_OPERACION_BD",
        message: err.message || "Error al procesar la operación en D1.",
      },
      400
    );
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

   const carteraResp = await handleCarteraRoutes(request, env);
    if (carteraResp) {
      return carteraResp;
    }

    const convivenciaResp = await handleConvivenciaRoutes(request, env);
    if (convivenciaResp) {
      return convivenciaResp;
    }
    const parqueaderosResp = await handleParqueaderosRoutes(request, env);
    if (parqueaderosResp) {
      return parqueaderosResp;
    }


    const url = new URL(request.url);

    if (url.pathname === "/api/auditoria" && request.method === "GET") {
      if (!env?.DB) {
        return new Response(JSON.stringify({ ok: false, message: "D1 no vinculada" }), {
          status: 500,
          headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" },
        });
      }
      const moduloFiltro = (url.searchParams.get("modulo") || "").trim().toUpperCase();
      const qFiltro = (url.searchParams.get("q") || "").trim().toLowerCase();

      const { results } = await env.DB.prepare(
        `SELECT id, ticket_id, copropiedad_id, actor_tipo, actor_id, accion, detalle, creado_en
         FROM auditoria_logs
         ORDER BY id DESC
         LIMIT 120`
      ).all();

      const registros = (results || []).map((row) => {
        let parsed = {};
        try { parsed = JSON.parse(row.detalle || "{}"); } catch {}
        const modulo = String(
          parsed.modulo ||
          (row.accion && row.accion.includes("PARQUEADERO") ? "PARQUEADEROS" :
           row.accion && row.accion.includes("CONVIVENCIA") ? "CONVIVENCIA" :
           row.accion && row.accion.includes("CARTERA") ? "CARTERA" : "ARCO")
        ).toUpperCase();
        const radicado = parsed.radicado || "";
        const hash_sha256 = parsed.hash_sha256 || "";
        return {
          ...row,
          modulo,
          radicado,
          hash_sha256,
          detalle_obj: parsed,
        };
      }).filter((item) => {
        if (moduloFiltro && moduloFiltro !== "TODOS" && item.modulo !== moduloFiltro) return false;
        if (qFiltro) {
          const hay = `${item.id} ${item.actor_id} ${item.accion} ${item.radicado} ${item.hash_sha256} ${item.modulo}`.toLowerCase();
          if (!hay.includes(qFiltro)) return false;
        }
        return true;
      });

      return new Response(JSON.stringify({ ok: true, logs: registros }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" },
      });
    }
    if (url.pathname === "/api/arco/pendientes" && request.method === "GET") {
      return handleGetPendientes(env);
    }

    if (url.pathname === "/api/arco/titulares" && request.method === "GET") {
      return handleGetTitulares(env);
    }

    if (url.pathname === "/api/arco/resolver-ticket" && request.method === "POST") {
      return handleResolverTicket(request, env);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("HabeasPH Worker activo", { status: 200 });
  },
};


