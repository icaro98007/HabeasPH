# HabeasPH — Agente de Protección de Datos y Derechos ARCO (Propiedad Horizontal)

Arquitectura local **Privacy-by-Design** para la recepción multicanal (WhatsApp Cloud API y Email), validación de identidad, gestión *Human-in-the-Loop* (HITL), mutación controlada de base de datos y notificación de resoluciones de derechos **ARCO** (Acceso, Rectificación, Cancelación/Supresión y Oposición) en copropiedades bajo la normativa colombiana.

## Marco Normativo
- **Ley 1581 de 2012** y **Decreto 1377 de 2013**: Protección de datos personales, legitimación del titular, trazabilidad inmutable y términos legales de respuesta (10/15 días hábiles).
- **Ley 675 de 2001**: Régimen de Propiedad Horizontal (colisión normativa frente al deber legal de conservación del libro de propietarios y gestión de cartera).

## Arquitectura y Stack Tecnológico
- **Orquestación de Flujos:** n8n (`localhost:5678`, Self-Hosted en Docker) con validación anti-duplicados de webhooks de Meta y bifurcación de operaciones (`APLICAR_BD_TITULAR` vs `RESOLVER_Y_NOTIFICAR`).
- **Inferencia IA Local:** Ollama (procesamiento local sin exposición de PII a APIs externas).
- **Base de Datos y Auditoría:** PostgreSQL 16 (`arco_ph_beta`, puerto local `5433`) con tablas `titulares`, `tickets_arco` y `auditoria_logs`.
- **Consola de Supervisión HITL:** Interfaz web (`frontend/panel_arco_hitl.html` en `http://localhost:8080/frontend/panel_arco_hitl.html`) para revisión jurídica, actualización en caliente de `titulares`, selección de canal de respuesta y cierre auditado.
- **Canales de Atención y Notificación:** WhatsApp Cloud API (Meta Graph API v27.0 vía túnel HTTPS Cloudflare) y Correo Electrónico.

## Estructura del Proyecto
- `frontend/panel_arco_hitl.html`: Consola operativa HITL.
- `database/`: Esquema DDL y consultas operativas SQL de los nodos PostgreSQL de n8n.
- `init-db/`: Scripts de inicialización automática montados en el contenedor PostgreSQL.
- `n8n_workflows/`: Flujos definitivos exportados (Ingesta, Bandeja GET y Resolución HITL POST).
- `scripts/iniciar_entorno.ps1`: Script PowerShell para levantar el servidor web local (`8080`) y el túnel HTTPS de Cloudflare (`5678`).
