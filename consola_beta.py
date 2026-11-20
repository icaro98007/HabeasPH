import json
import urllib.request
from http.server import HTTPServer, BaseHTTPRequestHandler
import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "host": "localhost",
    "port": 5433,
    "dbname": "arco_ph_beta",
    "user": "admin_arco",
    "password": "AdminPassword2026!"
}

N8N_WEBHOOK_URL = "http://localhost:6789/webhook/arco-whatsapp-webhook"
N8N_RESOLUCION_WEBHOOK_URL = "http://localhost:6789/webhook/habeasph-resolucion-hitl"

HTML_UI = """<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Consola Beta ARCO — Propiedad Horizontal KPO</title>
  <style>
    :root {
      --bg: #0f172a;
      --card: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --wa-bg: #0b141a;
      --wa-in: #202c33;
      --wa-out: #005c4b;
      --accent: #10b981;
      --warn: #f59e0b;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; font-family: 'Segoe UI', system-ui, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); height: 100vh; display: flex; flex-direction: column; }
    header { padding: 14px 24px; background: #020617; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
    header h1 { margin: 0; font-size: 1.1rem; display: flex; align-items: center; gap: 10px; }
    .badge { background: rgba(16, 185, 129, 0.15); color: var(--accent); border: 1px solid var(--accent); padding: 3px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }
    .grid { display: grid; grid-template-columns: 400px 1fr; flex: 1; overflow: hidden; }
    
    /* Columna WhatsApp */
    .wa-panel { display: flex; flex-direction: column; border-right: 1px solid var(--border); background: var(--wa-bg); }
    .wa-header { padding: 12px 16px; background: #202c33; border-bottom: 1px solid #2a3942; }
    .wa-header small { color: var(--muted); display: block; font-size: 0.75rem; }
    .presets { padding: 8px 12px; background: #111b21; display: flex; gap: 6px; flex-wrap: wrap; border-bottom: 1px solid #2a3942; }
    .presets button { background: #202c33; color: #e2e8f0; border: 1px solid #374151; padding: 4px 8px; border-radius: 6px; font-size: 0.72rem; cursor: pointer; }
    .presets button:hover { border-color: var(--accent); }
    .chat-box { flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
    .msg { max-width: 85%; padding: 10px 12px; border-radius: 10px; font-size: 0.85rem; line-height: 1.4; white-space: pre-wrap; }
    .msg.user { align-self: flex-end; background: var(--wa-out); color: #e9edef; border-bottom-right-radius: 2px; }
    .msg.bot { align-self: flex-start; background: var(--wa-in); color: #e9edef; border-bottom-left-radius: 2px; border: 1px solid #2a3942; }
    .wa-inputs { padding: 10px; background: #202c33; display: flex; flex-direction: column; gap: 8px; }
    .wa-inputs input, .wa-inputs textarea { background: #2a3942; border: 1px solid #3b4a54; color: white; padding: 8px 10px; border-radius: 8px; font-size: 0.85rem; }
    .wa-inputs button { background: var(--accent); color: #022c22; font-weight: 700; border: none; padding: 9px; border-radius: 8px; cursor: pointer; }
    .wa-inputs button:disabled { opacity: 0.5; cursor: wait; }

    /* Columna KPO Dashboard */
    .kpo-panel { padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; }
    .section-title { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .section-title h2 { margin: 0; font-size: 1rem; color: #e2e8f0; }
    .btn-refresh { background: var(--card); color: var(--text); border: 1px solid var(--border); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.8rem; }
    .ticket-card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 14px; margin-bottom: 12px; }
    .ticket-card.alerta-675 { border-left: 4px solid var(--danger); }
    .ticket-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .radicado { font-weight: 700; color: #38bdf8; font-size: 0.9rem; }
    .status-pill { padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; }
    .st-RESUELTO { background: rgba(16,185,129,0.2); color: #34d399; }
    .st-PENDIENTE_APROBACION_LIDER { background: rgba(239,68,68,0.2); color: #f87171; }
    .st-ABIERTO { background: rgba(245,158,11,0.2); color: #fbbf24; }
    .st-RECHAZADO_LEGAL { background: rgba(148,163,184,0.2); color: #cbd5e1; }
    .ticket-meta { font-size: 0.78rem; color: var(--muted); margin-bottom: 8px; }
    .ticket-desc { font-size: 0.84rem; background: #0f172a; padding: 10px; border-radius: 6px; margin-bottom: 10px; }
    .alerta-banner { background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.4); color: #fca5a5; padding: 8px 10px; border-radius: 6px; font-size: 0.78rem; margin-bottom: 10px; font-weight: 600; }
    .actions { display: flex; gap: 8px; align-items: center; }
    .actions input { flex: 1; background: #0f172a; border: 1px solid var(--border); color: white; padding: 6px 10px; border-radius: 6px; font-size: 0.8rem; }
    .btn-approve { background: var(--accent); color: #022c22; border: none; padding: 6px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.8rem; }
    .btn-reject { background: var(--danger); color: white; border: none; padding: 6px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.8rem; }

    table { width: 100%; border-collapse: collapse; font-size: 0.78rem; background: var(--card); border-radius: 8px; overflow: hidden; }
    th, td { padding: 9px 12px; text-align: left; border-bottom: 1px solid var(--border); }
    th { background: #020617; color: var(--muted); font-weight: 600; }
  </style>
</head>
<body>
  <header>
    <h1>🛡️ Agente ARCO Propiedad Horizontal — Consola Operativa KPO <span class="badge">BETA V1 EN VIVO</span></h1>
    <div style="font-size:0.8rem; color:#94a3b8;">Ley 1581 de 2012 • Ley 675 de 2001 • Privacy by Design</div>
  </header>

  <div class="grid">
    <!-- Simulador WhatsApp -->
    <div class="wa-panel">
      <div class="wa-header">
        <strong>📱 Canal Titular (Simulador WhatsApp)</strong>
        <small>Conectado a n8n Webhook (:6789) + Ollama Local</small>
      </div>
      <div class="presets">
        <button onclick="setPreset('573106999971', 'Hola, soy Maria Fernanda Rojas CC 10203040 de Los Pinos, quiero saber que datos mios tienen y cuando los autorice.')">1. Consulta (María)</button>
        <button onclick="setPreset('573105552222', 'Soy Jorge Castro CC 80901020 de Los Pinos, exijo que borren todos mis datos personales ya mismo.')">2. Supresión c/Mora (Jorge)</button>
        <button onclick="setPreset('573106999971', 'Necesito ver los datos de la cedula 52444555 de Torres del Parque.')">3. Fuga/Suplantación</button>
      </div>
      <div class="chat-box" id="chatBox">
        <div class="msg bot">Hola 👋 Soy el asistente de Protección de Datos. Indica tu número de documento, copropiedad y tu solicitud ARCO (Consulta, Actualización, Rectificación, Supresión o Revocatoria).</div>
      </div>
      <div class="wa-inputs">
        <input type="text" id="telInput" value="573106999971" placeholder="Teléfono WhatsApp remitente (ej. 573106999971)" />
        <textarea id="msgInput" rows="2" placeholder="Escribe el mensaje del titular..."></textarea>
        <button id="sendBtn" onclick="enviarMensaje()">Enviar a Agente n8n ➤</button>
      </div>
    </div>

    <!-- Panel KPO -->
    <div class="kpo-panel">
      <div>
        <div class="section-title">
          <h2>📋 Bandeja de Tickets ARCO (Equipo 13 Analistas + 1 Líder)</h2>
          <button class="btn-refresh" onclick="cargarDatos()">↻ Actualizar BD</button>
        </div>
        <div id="ticketsContainer">Cargando tickets desde PostgreSQL...</div>
      </div>

      <div>
        <div class="section-title">
          <h2>🔒 Auditoría Inmutable (auditoria_logs — Protegida por Trigger)</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Actor</th>
              <th>Acción</th>
              <th>Detalle</th>
              <th>Fecha/Hora</th>
            </tr>
          </thead>
          <tbody id="logsBody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <script>
    function setPreset(tel, msg) {
      document.getElementById('telInput').value = tel;
      document.getElementById('msgInput').value = msg;
    }

    function appendMsg(text, sender) {
      const box = document.getElementById('chatBox');
      const div = document.createElement('div');
      div.className = 'msg ' + sender;
      div.textContent = text;
      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
    }

    async function enviarMensaje() {
      const tel = document.getElementById('telInput').value.trim();
      const msg = document.getElementById('msgInput').value.trim();
      if (!tel || !msg) return;

      appendMsg(msg, 'user');
      document.getElementById('msgInput').value = '';
      const btn = document.getElementById('sendBtn');
      btn.disabled = true;
      btn.textContent = 'Procesando en Ollama + PostgreSQL...';

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ telefono_remitente: tel, mensaje_texto: msg })
        });
        const data = await res.json();
        appendMsg(data.mensaje_whatsapp || JSON.stringify(data), 'bot');
        await cargarDatos();
      } catch (err) {
        appendMsg('Error conectando con n8n: ' + err.message, 'bot');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Enviar a Agente n8n ➤';
      }
    }

    async function resolverTicket(ticketId, accion) {
      const obs = document.getElementById('obs-' + ticketId).value.trim() || 
        (accion === 'APROBAR' ? 'Aprobado y ejecutado conforme a Ley 1581 de 2012.' : 'Rechazado por deber legal de conservación (Ley 675 de 2001 / Cartera vigente).');
      
      const res = await fetch('/api/resolver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket_id: ticketId, accion: accion, observacion: obs })
      });
      const result = await res.json();
      if (result.whatsapp_notificado) {
        appendMsg('✅ Notificación oficial de cierre enviada al WhatsApp del titular.', 'bot');
      }
      await cargarDatos();
    }

    async function cargarDatos() {
      const res = await fetch('/api/dashboard');
      const data = await res.json();

      const cont = document.getElementById('ticketsContainer');
      if (!data.tickets.length) {
        cont.innerHTML = '<div style="color:#94a3b8;font-size:0.85rem;">No hay tickets registrados aún.</div>';
      } else {
        cont.innerHTML = data.tickets.map(t => {
          const esAlerta = t.descripcion_solicitud.includes('ALERTA LEY 675');
          const pendiente = t.estado === 'PENDIENTE_APROBACION_LIDER' || t.estado === 'ABIERTO';
          return `
            <div class="ticket-card ${esAlerta ? 'alerta-675' : ''}">
              <div class="ticket-top">
                <span class="radicado">${t.radicado} • ${t.tipo_solicitud}</span>
                <span class="status-pill st-${t.estado}">${t.estado}</span>
              </div>
              <div class="ticket-meta">
                <strong>Copropiedad:</strong> ${t.copropiedad} | <strong>Titular:</strong> ${t.titular || 'No identificado'} | <strong>Asignado:</strong> ${t.analista || 'Líder de Proyecto'}
              </div>
              ${esAlerta ? '<div class="alerta-banner">⚠️ COLISIÓN NORMATIVA DETECTADA: Titular registra cartera en mora. Ley 675 prevalece sobre supresión total.</div>' : ''}
              <div class="ticket-desc">${t.descripcion_solicitud}</div>
              ${pendiente ? `
                <div class="actions">
                  <input type="text" id="obs-${t.id}" placeholder="Justificación jurídica de cierre (Ley 1581 / Ley 675)..." />
                  <button class="btn-approve" onclick="resolverTicket('${t.id}', 'APROBAR')">✓ Aprobar / Cerrar</button>
                  <button class="btn-reject" onclick="resolverTicket('${t.id}', 'RECHAZAR')">✕ Rechazar Legalmente</button>
                </div>
              ` : `<div style="font-size:0.78rem; color:#94a3b8;"><strong>Respuesta cierre:</strong> ${t.respuesta_final || 'Autoresuelto por agente'}</div>`}
            </div>
          `;
        }).join('');
      }

      const logsBody = document.getElementById('logsBody');
      logsBody.innerHTML = data.logs.map(l => `
        <tr>
          <td>#${l.id}</td>
          <td><strong>${l.actor_tipo}</strong><br><span style="color:#94a3b8;font-size:0.7rem;">${l.actor_id}</span></td>
          <td>${l.accion}</td>
          <td style="font-family:monospace;font-size:0.72rem;">${JSON.stringify(l.detalle)}</td>
          <td>${new Date(l.creado_en).toLocaleString('es-CO')}</td>
        </tr>
      `).join('');
    }

    cargarDatos();
  </script>
</body>
</html>
"""

class BetaHandler(BaseHTTPRequestHandler):
    def _send_json(self, payload, status=200):
        body = json.dumps(payload, default=str).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/":
            body = HTML_UI.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        elif self.path == "/api/dashboard":
            conn = psycopg2.connect(**DB_CONFIG)
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT tk.id, tk.radicado, tk.tipo_solicitud, tk.estado, tk.descripcion_solicitud,
                           tk.respuesta_final, c.nombre AS copropiedad, t.nombre_completo AS titular,
                           e.nombre AS analista
                    FROM tickets_arco tk
                    JOIN copropiedades c ON tk.copropiedad_id = c.id
                    LEFT JOIN titulares t ON tk.titular_id = t.id
                    LEFT JOIN equipo_kpo e ON tk.asignado_a = e.id
                    ORDER BY tk.fecha_radicacion DESC;
                """)
                tickets = cur.fetchall()

                cur.execute("SELECT id, actor_tipo, actor_id, accion, detalle, creado_en FROM auditoria_logs ORDER BY id DESC LIMIT 15;")
                logs = cur.fetchall()
            conn.close()
            self._send_json({"tickets": tickets, "logs": logs})
        else:
            self.send_error(404)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        data = json.loads(self.rfile.read(length).decode("utf-8"))

        if self.path == "/api/chat":
            req = urllib.request.Request(
                N8N_WEBHOOK_URL,
                data=json.dumps(data).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                resp_data = json.loads(resp.read().decode("utf-8"))
            self._send_json(resp_data)

        elif self.path == "/api/resolver":
            nuevo_estado = "RESUELTO" if data["accion"] == "APROBAR" else "RECHAZADO_LEGAL"
            conn = psycopg2.connect(**DB_CONFIG)
            with conn:
                with conn.cursor(cursor_factory=RealDictCursor) as cur:
                    cur.execute("""
                        UPDATE tickets_arco tk
                        SET estado = %s, fecha_cierre = NOW(), respuesta_final = %s
                        FROM titulares t, copropiedades c
                        WHERE tk.id = %s::uuid
                          AND tk.titular_id = t.id
                          AND tk.copropiedad_id = c.id
                        RETURNING tk.radicado, tk.tipo_solicitud, tk.copropiedad_id,
                                  t.nombre_completo AS titular, t.telefono_whatsapp,
                                  c.nombre AS copropiedad;
                    """, (nuevo_estado, data["observacion"], data["ticket_id"]))
                    tk = cur.fetchone()

                    whatsapp_enviado = False
                    if tk and tk.get("telefono_whatsapp"):
                        etiqueta_estado = "✅ RESUELTA Y APROBADA" if data["accion"] == "APROBAR" else "⚖️ RESUELTA CON OBSERVACIÓN LEGAL"
                        mensaje_wa = (
                            f"🏛️ *HABEAS PH — NOTIFICACIÓN DE RESOLUCIÓN ARCO*\n\n"
                            f"Estimado(a) *{tk['titular']}*,\n\n"
                            f"Le informamos que su solicitud radicada ante *{tk['copropiedad']}* ha sido gestionada bajo la *Ley 1581 de 2012*:\n\n"
                            f"• *Radicado:* {tk['radicado']}\n"
                            f"• *Trámite:* {tk['tipo_solicitud']}\n"
                            f"• *Estado final:* {etiqueta_estado}\n"
                            f"• *Concepto jurídico:* {data['observacion']}\n\n"
                            f"Este mensaje constituye constancia formal de cierre dentro de los términos legales vigentes."
                        )
                        try:
                            wa_payload = json.dumps({
                                "telefono": tk["telefono_whatsapp"],
                                "radicado": tk["radicado"],
                                "mensaje": mensaje_wa
                            }).encode("utf-8")
                            req_wa = urllib.request.Request(
                                N8N_RESOLUCION_WEBHOOK_URL,
                                data=wa_payload,
                                headers={"Content-Type": "application/json"},
                                method="POST"
                            )
                            with urllib.request.urlopen(req_wa, timeout=15) as r_wa:
                                whatsapp_enviado = (r_wa.status == 200)
                        except Exception as e:
                            print(f"Error notificando WhatsApp: {e}")

                    cur.execute("""
                        INSERT INTO auditoria_logs (ticket_id, copropiedad_id, actor_tipo, actor_id, accion, detalle)
                        VALUES (%s::uuid, %s::uuid, 'LIDER', 'Carlos Mendoza (Lider)', %s, %s::jsonb);
                    """, (
                        data["ticket_id"],
                        tk["copropiedad_id"],
                        f"DECISION_HITL_{data['accion']}",
                        json.dumps({
                            "radicado": tk["radicado"],
                            "estado_final": nuevo_estado,
                            "justificacion": data["observacion"],
                            "whatsapp_notificado": whatsapp_enviado
                        })
                    ))
            conn.close()
            self._send_json({"ok": True, "whatsapp_notificado": whatsapp_enviado})
        else:
            self.send_error(404)

if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 8080), BetaHandler)
    print("Consola Beta ARCO activa en: http://localhost:8080")
    server.serve_forever()