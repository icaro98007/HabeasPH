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

function formatearFechaLargaCO(fechaIso) {
  const d = new Date(fechaIso);
  const dia = d.toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
  });
  const mes = d.toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    month: "long",
  });
  const anio = d.toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
  });
  return `${dia} de ${mes} de ${anio}`;
}

function construirCertificadoFormal({
  radicado,
  unidad,
  tipoSolicitud,
  estado,
  fechaCierre,
  hashSello,
  analistaId,
  copropiedad = {},
  titular = {},
  saldoDetalle = { capital: 0, mora: 0, multas: 0, total: 0 },
  administradorNombre = "Administración General PH",
  administradorCedula = "No registrada",
  ciudad = "Bogotá D.C.",
  finalidad = "trámite notarial / compraventa / entrega de inmueble / arrendamiento",
  contactoAdmin = "administracion@habeasph.local · Tel. (601) 000-0000",
  observacionAnalista = "",
}) {
  const codigoVerificacion = `HPH-${String(hashSello || "").slice(0, 10).toUpperCase()}`;
  const fechaLarga = formatearFechaLargaCO(fechaCierre);

  const nombrePH = (
    copropiedad?.nombre || "CONJUNTO RESIDENCIAL ALTOS DEL PARQUE P.H."
  ).trim();
  const nitPH = (copropiedad?.nit || "900123456-7").trim();
  const direccionPH = (
    copropiedad?.direccion || `Dirección de la Copropiedad · ${ciudad}`
  ).trim();

  const nombreTitular = (
    titular?.nombre_completo || "Titular de Unidad"
  ).trim();
  const cedulaTitular = (titular?.numero_documento || "No registrada").trim();
  const esTenedor = String(titular?.calidad || "")
    .toUpperCase()
    .includes("ARREND");
  const calidadTexto = esTenedor ? "tenedor(a)" : "propietario(a)";
  const matricula = (
    titular?.matricula_inmobiliaria || "Por verificar en folio"
  ).trim();

  if (estado === "APROBADO" && tipoSolicitud === "PAZ_Y_SALVO") {
    return [
      `${nombrePH.toUpperCase()}`,
      `NIT: ${nitPH}`,
      `Dirección: ${direccionPH}`,
      ``,
      `CERTIFICADO DE PAZ Y SALVO`,
      ``,
      `Ciudad y fecha de expedición: ${ciudad}, ${fechaLarga}`,
      ``,
      `El suscrito ${administradorNombre}, identificado con cédula de ciudadanía No. ${administradorCedula}, en calidad de representante legal del ${nombrePH},`,
      ``,
      `CERTIFICA QUE:`,
      ``,
      `El/La señor(a) ${nombreTitular}, identificado(a) con cédula de ciudadanía No. ${cedulaTitular}, en su calidad de ${calidadTexto} del inmueble identificado como ${unidad} (Matrícula inmobiliaria No. ${matricula}), se encuentra A PAZ Y SALVO por concepto de expensas comunes (cuotas ordinarias y extraordinarias de administración) hasta el día ${fechaLarga}.`,
      ``,
      `Este certificado se expide a solicitud del interesado para fines de ${finalidad}.`,
      observacionAnalista ? `\nObservación administrativa: ${observacionAnalista}` : ``,
      ``,
      `Atentamente,`,
      ``,
      `_______________________________`,
      `${administradorNombre}`,
      `Representante Legal`,
      `${nombrePH}`,
      `${contactoAdmin}`,
      ``,
      `--- Control Digital Antifraude HabeasPH ---`,
      `Radicado: ${radicado} | Código Verificación: ${codigoVerificacion} | Operador: ${analistaId}`,
      `Sello SHA-256: ${hashSello}`,
    ]
      .filter((linea) => linea !== undefined && linea !== null)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n");
  }

  if (estado === "RECHAZADO_LEGAL" && tipoSolicitud === "PAZ_Y_SALVO" && Number(saldoDetalle.total || 0) > 0) {
    const fmt = (n) => `$${Number(n || 0).toLocaleString("es-CO")} COP`;
    return [
      `${nombrePH.toUpperCase()}`,
      `NIT: ${nitPH}`,
      `Dirección: ${direccionPH}`,
      ``,
      `COMUNICACIÓN DE NO EXPEDICIÓN DE PAZ Y SALVO · LEY 675 DE 2001`,
      ``,
      `Ciudad y fecha de expedición: ${ciudad}, ${fechaLarga}`,
      `Radicado: ${radicado} | Inmueble: ${unidad}`,
      `Titular / Tenedor: ${nombreTitular} (CC ${cedulaTitular}) · Calidad: ${calidadTexto}`,
      ``,
      `La Administración informa que NO es procedente expedir el Certificado de Paz y Salvo para la unidad ${unidad} a la fecha ${fechaLarga}, por cuanto el inmueble registra saldo exigible pendiente por concepto de cartera y obligaciones de la copropiedad:`,
      `- Saldo de capital: ${fmt(saldoDetalle.capital)}`,
      `- Intereses de mora: ${fmt(saldoDetalle.mora)}`,
      `- Multas pendientes: ${fmt(saldoDetalle.multas)}`,
      `- Total saldo exigible: ${fmt(saldoDetalle.total)}`,
      ``,
      observacionAnalista
        ? `Observación de administración: ${observacionAnalista}`
        : `Una vez acreditado y aplicado el pago total del saldo exigible, podrá solicitar nuevamente la expedición del Paz y Salvo.`,
      ``,
      `Atentamente,`,
      ``,
      `_______________________________`,
      `${administradorNombre}`,
      `Representante Legal`,
      `${nombrePH}`,
      `${contactoAdmin}`,
      ``,
      `--- Trazabilidad HabeasPH (Notificación exclusiva al titular) ---`,
      `Código Verificación: ${codigoVerificacion} | Operador: ${analistaId}`,
      `Sello SHA-256: ${hashSello}`,
    ].join("\n");
  }

  return [
    `${nombrePH.toUpperCase()}`,
    `NIT: ${nitPH}`,
    `Dirección: ${direccionPH}`,
    ``,
    `CONSTANCIA DE TRÁMITE DE CARTERA · LEY 675 DE 2001`,
    ``,
    `Ciudad y fecha de expedición: ${ciudad}, ${fechaLarga}`,
    `Radicado: ${radicado} | Tipo: ${tipoSolicitud} | Estado Final: ${estado}`,
    `Inmueble: ${unidad} | Titular: ${nombreTitular} (CC ${cedulaTitular})`,
    ``,
    observacionAnalista ||
      `Trámite gestionado bajo criterios Zero-PII y normativa vigente de Propiedad Horizontal.`,
    ``,
    `Atentamente,`,
    ``,
    `_______________________________`,
    `${administradorNombre}`,
    `Representante Legal`,
    `${nombrePH}`,
    `${contactoAdmin}`,
    ``,
    `--- Control Digital Antifraude HabeasPH ---`,
    `Código Verificación: ${codigoVerificacion} | Operador: ${analistaId}`,
    `Sello SHA-256: ${hashSello}`,
  ].join("\n");
}

async function enviarCorreoResend(env, { to, subject, text, html }) {
  if (!env?.RESEND_API_KEY) {
    return { enviado: false, to, motivo: "Falta configurar RESEND_API_KEY en Wrangler secrets" };
  }
  if (!to) {
    return { enviado: false, motivo: "Destinatario no definido" };
  }

  const from = env.EMAIL_FROM || "HabeasPH <onboarding@resend.dev>";

  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text,
        html,
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return {
        enviado: false,
        to,
        motivo: data?.message || `Resend HTTP ${resp.status}`,
      };
    }
    return {
      enviado: true,
      to,
      id: data?.id || null,
    };
  } catch (err) {
    return {
      enviado: false,
      to,
      motivo: err?.message || String(err),
    };
  }
}

async function notificarCarteraSegunEstado(env, {
  correoTitular,
  radicado,
  unidad,
  tipoSolicitud,
  estado,
  certificadoTexto,
  hashSello,
  fechaCierre,
  analistaId,
  administradorNombre,
  enviarAPorteria = false,
}) {
  const codigoVerificacion = `HPH-${String(hashSello || "").slice(0, 10).toUpperCase()}`;

  const htmlComun = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 700px;">
      <div style="background: #09253b; color: #f8fafc; padding: 14px 18px; border-radius: 8px 8px 0 0;">
        <div style="font-size: 16px; font-weight: bold;">HabeasPH · Constancia Oficial de Cartera</div>
        <div style="font-size: 12px; color: #cbd5e1;">Ley 675 de 2001 · Ley 1581 de 2012</div>
      </div>
      <div style="border: 1px solid #cbd5e1; border-top: none; border-radius: 0 0 8px 8px; padding: 16px;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 13px;">
          <tr><td style="padding: 6px; border: 1px solid #e2e8f0;"><strong>Radicado</strong></td><td style="padding: 6px; border: 1px solid #e2e8f0;">${escapeHtml(radicado)}</td></tr>
          <tr><td style="padding: 6px; border: 1px solid #e2e8f0;"><strong>Unidad</strong></td><td style="padding: 6px; border: 1px solid #e2e8f0;">${escapeHtml(unidad)}</td></tr>
          <tr><td style="padding: 6px; border: 1px solid #e2e8f0;"><strong>Tipo / Estado</strong></td><td style="padding: 6px; border: 1px solid #e2e8f0;">${escapeHtml(tipoSolicitud)} · <strong>${escapeHtml(estado)}</strong></td></tr>
          <tr><td style="padding: 6px; border: 1px solid #e2e8f0;"><strong>Código Verificación</strong></td><td style="padding: 6px; border: 1px solid #e2e8f0; font-family: monospace;">${escapeHtml(codigoVerificacion)}</td></tr>
          <tr><td style="padding: 6px; border: 1px solid #e2e8f0;"><strong>Sello SHA-256</strong></td><td style="padding: 6px; border: 1px solid #e2e8f0; font-family: monospace; font-size: 11px;">${escapeHtml(hashSello)}</td></tr>
          <tr><td style="padding: 6px; border: 1px solid #e2e8f0;"><strong>Fecha Cierre (UTC)</strong></td><td style="padding: 6px; border: 1px solid #e2e8f0;">${escapeHtml(fechaCierre)}</td></tr>
        </table>
        <pre style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 14px; white-space: pre-wrap; font-family: Consolas, monospace; font-size: 12px;">${escapeHtml(certificadoTexto)}</pre>
        <div style="margin-top: 14px; padding-top: 10px; border-top: 1px dashed #94a3b8; font-size: 12px; color: #334155;">
          <strong>Representante Legal:</strong> ${escapeHtml(administradorNombre)} · Analista HITL: ${escapeHtml(analistaId)}
        </div>
      </div>
    </div>
  `;

  const resTitular = correoTitular
    ? await enviarCorreoResend(env, {
        to: correoTitular,
        subject: `[HabeasPH · ${radicado}] ${tipoSolicitud} (${estado}) · Verif. ${codigoVerificacion}`,
        text: certificadoTexto,
        html: htmlComun,
      })
    : { enviado: false, motivo: "El titular no tiene correo registrado" };

  if (!enviarAPorteria) {
    return {
      titular: resTitular,
      porteria: { enviado: false, omitido: true, motivo: "No aplica envío a portería en rechazo o trámite no aprobado" },
    };
  }

  const correoPorteria = env?.PORTERIA_EMAIL || "hge1232009@gmail.com";
  const textoPorteria = [
    `COPIA DE CONTROL ANTIFRAUDE PARA PORTERÍA`,
    `Verifique que el radicado, código (${codigoVerificacion}) y sello SHA-256 presentados coincidan exactamente con este registro oficial:`,
    ``,
    certificadoTexto,
  ].join("\n");

  const resPorteria = await enviarCorreoResend(env, {
    to: correoPorteria,
    subject: `[PORTERÍA · VERIFICACIÓN ${codigoVerificacion}] ${radicado} · ${unidad} (${estado})`,
    text: textoPorteria,
    html: htmlComun,
  });

  return {
    titular: resTitular,
    porteria: resPorteria,
  };
}

export async function handleCarteraRoutes(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/panel_cartera_hitl" && request.method === "GET") {
    return new Response(renderPanelCarteraHTML(), {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (path === "/api/cartera/tickets" && request.method === "GET") {
    if (!env?.DB) {
      return jsonResponse({ ok: false, message: "D1 no vinculada" }, 500);
    }

    const { results } = await env.DB.prepare(
      `SELECT
        tc.id,
        tc.radicado,
        tc.copropiedad_id,
        tc.titular_id,
        tc.unidad_inmobiliaria,
        tc.canal_origen,
        tc.tipo_solicitud,
        tc.resumen_anonimizado,
        tc.borrador_respuesta,
        tc.estado,
        tc.fecha_radicacion,
        tc.fecha_limite_sla,
        tc.fecha_cierre,
        tc.respuesta_final,
        cu.saldo_capital,
        cu.intereses_mora,
        cu.multas_pendientes,
        cu.acuerdo_pago_activo,
        cu.estado_cartera
      FROM tickets_cartera tc
      LEFT JOIN cartera_unidades cu
        ON cu.titular_id = tc.titular_id
        AND cu.copropiedad_id = tc.copropiedad_id
      ORDER BY
        CASE tc.estado WHEN 'PENDIENTE' THEN 0 ELSE 1 END,
        datetime(tc.fecha_radicacion) DESC`
    ).all();

    return jsonResponse({ ok: true, tickets: results || [] });
  }

  if (path === "/api/cartera/resolver" && request.method === "POST") {
    if (!env?.DB) {
      return jsonResponse({ ok: false, message: "D1 no vinculada" }, 500);
    }

    const payload = await request.json().catch(() => null);
    if (!payload || !payload.radicado) {
      return jsonResponse({ ok: false, message: "Falta el campo radicado." }, 400);
    }

    const radicado = String(payload.radicado).trim();
    const ticket = await env.DB.prepare(
      `SELECT * FROM tickets_cartera WHERE radicado = ?`
    )
      .bind(radicado)
      .first();

    if (!ticket) {
      return jsonResponse({ ok: false, message: `Radicado ${radicado} no encontrado.` }, 404);
    }

    if (["APROBADO", "RECHAZADO_LEGAL"].includes(ticket.estado)) {
      return jsonResponse(
        { ok: false, message: `El ticket ${radicado} ya fue cerrado (${ticket.estado}).` },
        409
      );
    }

    const decisionRaw = String(payload.decision || "APROBADO").toUpperCase();
    const nuevoEstado = decisionRaw === "RECHAZADO" ? "RECHAZADO_LEGAL" : "APROBADO";
    const observacionAnalista = String(payload.respuesta_final || "").trim();
    const analistaId = String(payload.analista_id || "ANALISTA_KPO_01");
    const administradorNombre = String(
      payload.administrador_nombre || "Administración General PH"
    ).trim();
    const administradorCedula = String(
      payload.administrador_cedula || "No registrada"
    ).trim();
    const ciudad = String(payload.ciudad || "Bogotá D.C.").trim();
    const finalidad = String(
      payload.finalidad ||
        "trámite notarial / compraventa / entrega de inmueble / arrendamiento"
    ).trim();
    const contactoAdmin = String(
      payload.contacto_admin ||
        env?.CONTACTO_ADMIN ||
        "administracion@habeasph.local · Tel. (601) 000-0000"
    ).trim();
    const fechaCierre = new Date().toISOString();

    const carteraUnidad = await env.DB.prepare(
      `SELECT saldo_capital, intereses_mora, multas_pendientes, estado_cartera
       FROM cartera_unidades
       WHERE copropiedad_id = ?
         AND (titular_id = ? OR unidad_inmobiliaria = ?)
       LIMIT 1`
    )
      .bind(ticket.copropiedad_id, ticket.titular_id, ticket.unidad_inmobiliaria)
      .first();

    const capital = Number(carteraUnidad?.saldo_capital || 0);
    const mora = Number(carteraUnidad?.intereses_mora || 0);
    const multas = Number(carteraUnidad?.multas_pendientes || 0);
    const saldoTotal = capital + mora + multas;

    if (nuevoEstado === "APROBADO" && ticket.tipo_solicitud === "PAZ_Y_SALVO" && saldoTotal > 0) {
      return jsonResponse(
        {
          ok: false,
          code: "SALDO_PENDIENTE_PAZ_Y_SALVO",
          message: `No se puede aprobar el PAZ_Y_SALVO para ${ticket.unidad_inmobiliaria}: registra saldo exigible de $${saldoTotal.toLocaleString("es-CO")} COP (capital $${capital.toLocaleString("es-CO")}, mora $${mora.toLocaleString("es-CO")}, multas $${multas.toLocaleString("es-CO")}). Ciérrelo como RECHAZADO.`,
          saldo_total: saldoTotal,
        },
        400
      );
    }

    let hashSello = "";
    let certificadoTexto = "";
    let notificacion = { titular: { enviado: false }, porteria: { enviado: false, omitido: true } };

    try {
      let copropiedad = {};
      if (ticket.copropiedad_id) {
        try {
          copropiedad =
            (await env.DB.prepare(
              `SELECT * FROM copropiedades WHERE id = ?`
            )
              .bind(ticket.copropiedad_id)
              .first()) || {};
        } catch {
          copropiedad = {};
        }
      }

      let titular = {};
      if (ticket.titular_id) {
        try {
          titular =
            (await env.DB.prepare(
              `SELECT * FROM titulares WHERE id = ?`
            )
              .bind(ticket.titular_id)
              .first()) || {};
        } catch {
          titular = {};
        }
      }

      if (payload.direccion_ph) {
        copropiedad = { ...copropiedad, direccion: String(payload.direccion_ph).trim() };
      }
      if (payload.matricula_inmobiliaria) {
        titular = {
          ...titular,
          matricula_inmobiliaria: String(payload.matricula_inmobiliaria).trim(),
        };
      }

      hashSello = await sha256Hex(
        `${radicado}|${nuevoEstado}|${analistaId}|${administradorNombre}|${administradorCedula}|${observacionAnalista}|${fechaCierre}`
      );

      const enviarAPorteria = nuevoEstado === "APROBADO" && ticket.tipo_solicitud === "PAZ_Y_SALVO";

      certificadoTexto = construirCertificadoFormal({
        radicado,
        unidad: ticket.unidad_inmobiliaria,
        tipoSolicitud: ticket.tipo_solicitud,
        estado: nuevoEstado,
        fechaCierre,
        hashSello,
        analistaId,
        copropiedad,
        titular,
        saldoDetalle: { capital, mora, multas, total: saldoTotal },
        administradorNombre,
        administradorCedula,
        ciudad,
        finalidad,
        contactoAdmin,
        observacionAnalista,
      });

      await env.DB.prepare(
        `UPDATE tickets_cartera
         SET estado = ?,
             fecha_cierre = ?,
             respuesta_final = ?
         WHERE id = ?`
      )
        .bind(nuevoEstado, fechaCierre, certificadoTexto, ticket.id)
        .run();

      if (nuevoEstado === "APROBADO" && ticket.tipo_solicitud === "PAZ_Y_SALVO" && ticket.titular_id) {
        try {
          await env.DB.prepare(
            `UPDATE titulares
             SET tiene_cartera_mora = 0,
                 actualizado_en = ?
             WHERE id = ?`
          )
            .bind(fechaCierre, ticket.titular_id)
            .run();
        } catch {
          await env.DB.prepare(
            `UPDATE titulares
             SET tiene_cartera_mora = 0
             WHERE id = ?`
          )
            .bind(ticket.titular_id)
            .run();
        }
      }

      notificacion = await notificarCarteraSegunEstado(env, {
        correoTitular: titular?.correo || null,
        radicado,
        unidad: ticket.unidad_inmobiliaria,
        tipoSolicitud: ticket.tipo_solicitud,
        estado: nuevoEstado,
        certificadoTexto,
        hashSello,
        fechaCierre,
        analistaId,
        administradorNombre,
        enviarAPorteria,
      });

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
          "CIERRE_TICKET_CARTERA_HITL",
          JSON.stringify({
            modulo: "CARTERA",
            ticket_id_cartera: ticket.id,
            radicado,
            unidad_inmobiliaria: ticket.unidad_inmobiliaria,
            tipo_solicitud: ticket.tipo_solicitud,
            decision: nuevoEstado,
            saldo_verificado: saldoTotal,
            hash_sha256: hashSello,
            codigo_verificacion: `HPH-${hashSello.slice(0, 10).toUpperCase()}`,
            administrador_firma: administradorNombre,
            administrador_cedula: administradorCedula,
            correo_titular_enviado: Boolean(notificacion?.titular?.enviado),
            correo_porteria_enviado: Boolean(notificacion?.porteria?.enviado),
            fecha_cierre: fechaCierre,
          })
        )
        .run();
    } catch (err) {
      return jsonResponse(
        { ok: false, message: `Error SQL/D1 en cartera: ${err?.message || String(err)}` },
        500
      );
    }

    return jsonResponse({
      ok: true,
      radicado,
      estado: nuevoEstado,
      fecha_cierre: fechaCierre,
      codigo_verificacion: `HPH-${hashSello.slice(0, 10).toUpperCase()}`,
      hash_sha256: hashSello,
      certificado_texto: certificadoTexto,
      notificacion,
    });
  }

  return null;
}

function renderPanelCarteraHTML() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Consola HITL · HabeasPH · Cartera y Paz y Salvos</title>
  <style>
    :root {
      --bg: #09253b; --surface: #0f314d; --border: #234e70;
      --text: #f8fafc; --muted: #cbd5e1; --accent: #0d8a6a;
      --danger: #ef4444; --info: #38bdf8;
    }
    * { box-sizing: border-box; font-family: Arial, system-ui, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); padding: 20px; }
    .container { max-width: 1120px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
    h1 { font-size: 1.25rem; margin: 0; }
    h1 span { color: #34d399; }
    .sub { color: var(--muted); font-size: 0.82rem; margin-top: 4px; }
    .nav-links a { color: #ffffff; background: var(--surface); text-decoration: none; font-size: 0.85rem; border: 1px solid var(--border); padding: 7px 14px; border-radius: 8px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-bottom: 22px; }
    .kpi { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }
    .kpi span { color: var(--muted); font-size: 0.8rem; display: block; }
    .kpi strong { font-size: 1.55rem; margin-top: 6px; display: block; }
    .ticket { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 18px; margin-bottom: 16px; }
    .ticket-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .badge { padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 700; }
    .AL_DIA, .APROBADO { background: rgba(13,138,106,0.28); color: #6ee7b7; }
    .MORA_TEMPRANA, .PENDIENTE { background: rgba(245,158,11,0.25); color: #fcd34d; }
    .MORA_CRITICA, .COBRO_JURIDICO, .RECHAZADO_LEGAL { background: rgba(239,68,68,0.25); color: #fca5a5; }
    .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; background: var(--bg); padding: 12px; border-radius: 8px; font-size: 0.85rem; margin-bottom: 12px; }
    .firma-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-bottom: 10px; }
    .field-box { display: flex; flex-direction: column; gap: 4px; }
    .field-box label { font-size: 0.78rem; color: var(--muted); }
    .field-box input { background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 6px; padding: 7px 10px; font-size: 0.84rem; }
    textarea { width: 100%; min-height: 170px; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 10px; font-family: Consolas, monospace; font-size: 0.82rem; resize: vertical; }
    .actions { display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
    button { border: none; padding: 9px 16px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 0.85rem; }
    .btn-approve { background: var(--accent); color: #ffffff; }
    .btn-reject { background: transparent; border: 1px solid var(--danger); color: #fca5a5; }
    .empty { background: var(--surface); border: 1px dashed var(--border); padding: 24px; border-radius: 10px; text-align: center; color: var(--muted); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>Habeas<span>PH</span> · Consola HITL Cartera y Paz y Salvos</h1>
        <div class="sub">Zero-PII Architecture · Ley 675 de 2001 &amp; Ley 1581 de 2012 · Copia Antifraude Portería</div>
      </div>
      <div class="nav-links">
        <a href="/panel_arco_hitl">← Panel Derechos ARCO</a>
      </div>
    </header>

    <section class="kpis">
      <div class="kpi"><span>Pendientes en Cola HITL</span><strong id="kpi-pendientes">0</strong></div>
      <div class="kpi"><span>Paz y Salvos Solicitados</span><strong id="kpi-pys">0</strong></div>
      <div class="kpi"><span>Cartera Total en Revisión</span><strong id="kpi-deuda">$0</strong></div>
    </section>

    <main id="lista-tickets">Cargando cola de cartera...</main>
  </div>

  <script>
    const fmtCOP = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val || 0);

    async function cargarTickets() {
      const res = await fetch('/api/cartera/tickets');
      const data = await res.json();
      const tickets = data.tickets || [];

      document.getElementById('kpi-pendientes').textContent = tickets.filter(t => t.estado === 'PENDIENTE').length;
      document.getElementById('kpi-pys').textContent = tickets.filter(t => t.tipo_solicitud === 'PAZ_Y_SALVO').length;
      const deudaTotal = tickets.reduce((acc, t) => acc + (t.saldo_capital || 0) + (t.intereses_mora || 0) + (t.multas_pendientes || 0), 0);
      document.getElementById('kpi-deuda').textContent = fmtCOP(deudaTotal);

      const contenedor = document.getElementById('lista-tickets');
      if (!tickets.length) {
        contenedor.innerHTML = '<div class="empty">No hay solicitudes registradas en <code>tickets_cartera</code>.</div>';
        return;
      }

      contenedor.innerHTML = tickets.map(t => {
        const total = (t.saldo_capital || 0) + (t.intereses_mora || 0) + (t.multas_pendientes || 0);
        const textoActual = t.respuesta_final || t.borrador_respuesta || '';
        const cerrado = t.estado !== 'PENDIENTE';
        return \`
          <article class="ticket">
            <div class="ticket-top">
              <div>
                <strong>\${t.radicado}</strong> · Unidad <strong>\${t.unidad_inmobiliaria}</strong> · <small>\${t.canal_origen} · \${t.tipo_solicitud}</small>
              </div>
              <div>
                <span class="badge \${t.estado_cartera || 'AL_DIA'}">\${t.estado_cartera || 'SIN_SALDO'}</span>
                <span class="badge \${t.estado}">HITL: \${t.estado}</span>
              </div>
            </div>
            <div class="meta-grid">
              <div><small style="color:var(--muted)">Capital:</small><br><strong>\${fmtCOP(t.saldo_capital)}</strong></div>
              <div><small style="color:var(--muted)">Intereses Mora:</small><br><strong>\${fmtCOP(t.intereses_mora)}</strong></div>
              <div><small style="color:var(--muted)">Multas:</small><br><strong>\${fmtCOP(t.multas_pendientes)}</strong></div>
              <div><small style="color:var(--muted)">Total Exigible:</small><br><strong style="color:var(--info)">\${fmtCOP(total)}</strong></div>
            </div>
            <p style="font-size:0.85rem; color:var(--muted); margin:0 0 10px 0;"><strong>Resumen Zero-PII:</strong> \${t.resumen_anonimizado}</p>
            \${cerrado ? '' : \`
              <div class="firma-grid">
                <div class="field-box">
                  <label for="adm-\${t.radicado}">Representante Legal / Administrador</label>
                  <input id="adm-\${t.radicado}" type="text" value="Administración General PH" />
                </div>
                <div class="field-box">
                  <label for="cc-\${t.radicado}">Cédula Representante Legal</label>
                  <input id="cc-\${t.radicado}" type="text" value="80123456" />
                </div>
                <div class="field-box">
                  <label for="ciu-\${t.radicado}">Ciudad</label>
                  <input id="ciu-\${t.radicado}" type="text" value="Bogotá D.C." />
                </div>
                <div class="field-box">
                  <label for="fin-\${t.radicado}">Finalidad del Trámite</label>
                  <input id="fin-\${t.radicado}" type="text" value="trámite notarial / compraventa / entrega de inmueble / arrendamiento" />
                </div>
              </div>
            \`}
            <textarea id="txt-\${t.radicado}" \${cerrado ? 'readonly' : ''}>\${textoActual}</textarea>
            \${cerrado ? '' : \`
              <div class="actions">
                <button class="btn-approve" onclick="resolverTicket('\${t.radicado}', 'APROBADO')">Aprobar, Firmar y Emitir</button>
                <button class="btn-reject" onclick="resolverTicket('\${t.radicado}', 'RECHAZADO')">Rechazar / Solicitar Soporte</button>
              </div>
            \`}
          </article>
        \`;
      }).join('');
    }

    async function resolverTicket(radicado, decision) {
      const respuesta_final = document.getElementById('txt-' + radicado).value;
      const administrador_nombre = document.getElementById('adm-' + radicado)?.value || 'Administración General PH';
      const administrador_cedula = document.getElementById('cc-' + radicado)?.value || 'No registrada';
      const ciudad = document.getElementById('ciu-' + radicado)?.value || 'Bogotá D.C.';
      const finalidad = document.getElementById('fin-' + radicado)?.value || 'trámite notarial / compraventa / entrega de inmueble / arrendamiento';

      const res = await fetch('/api/cartera/resolver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          radicado,
          decision,
          respuesta_final,
          analista_id: 'ANALISTA_KPO_01',
          administrador_nombre,
          administrador_cedula,
          ciudad,
          finalidad
        })
      });
      const data = await res.json();
      if (data.ok) cargarTickets();
      else alert(data.message || 'Error al procesar ticket');
    }

    cargarTickets();
  </script>
</body>
</html>`;
}