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
    const respuestaFinal = String(payload.respuesta_final || "").trim();
    const analistaId = String(payload.analista_id || "ANALISTA_KPO_01");
    const fechaCierre = new Date().toISOString();

    await env.DB.prepare(
      `UPDATE tickets_cartera
       SET estado = ?,
           fecha_cierre = ?,
           respuesta_final = ?
       WHERE id = ?`
    )
      .bind(nuevoEstado, fechaCierre, respuestaFinal, ticket.id)
      .run();

    if (nuevoEstado === "APROBADO" && ticket.tipo_solicitud === "PAZ_Y_SALVO") {
      await env.DB.prepare(
        `UPDATE titulares
         SET tiene_cartera_mora = 0,
             actualizado_en = ?
         WHERE id = ?`
      )
        .bind(fechaCierre, ticket.titular_id)
        .run();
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
        "CIERRE_TICKET_CARTERA_HITL",
        JSON.stringify({
          modulo: "CARTERA",
          radicado,
          unidad_inmobiliaria: ticket.unidad_inmobiliaria,
          tipo_solicitud: ticket.tipo_solicitud,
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
    textarea { width: 100%; min-height: 92px; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 10px; font-size: 0.9rem; resize: vertical; }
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
        <div class="sub">Zero-PII Architecture · Ley 675 de 2001 &amp; Ley 1581 de 2012</div>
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
            <textarea id="txt-\${t.radicado}" \${cerrado ? 'readonly' : ''}>\${textoActual}</textarea>
            \${cerrado ? '' : \`
              <div class="actions">
                <button class="btn-approve" onclick="resolverTicket('\${t.radicado}', 'APROBADO')">Aprobar, Sellar y Emitir</button>
                <button class="btn-reject" onclick="resolverTicket('\${t.radicado}', 'RECHAZADO')">Rechazar / Solicitar Soporte</button>
              </div>
            \`}
          </article>
        \`;
      }).join('');
    }

    async function resolverTicket(radicado, decision) {
      const respuesta_final = document.getElementById('txt-' + radicado).value;
      const res = await fetch('/api/cartera/resolver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ radicado, decision, respuesta_final, analista_id: 'ANALISTA_KPO_01' })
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
