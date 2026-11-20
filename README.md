# HabeasPH — Agente de Protección de Datos y Derechos ARCO (Propiedad Horizontal)

Arquitectura local **Privacy-by-Design** para la recepción, validación de identidad, gestión *Human-in-the-Loop* (HITL) y notificación de resoluciones de derechos **ARCO** (Acceso, Rectificación, Cancelación/Supresión y Oposición) en copropiedades bajo la normativa colombiana.

## Marco Normativo
* **Ley 1581 de 2012** y **Decreto 1377 de 2013**: Protección de datos personales, legitimación del titular, trazabilidad inmutable y términos legales de respuesta.
* **Ley 675 de 2001**: Régimen de Propiedad Horizontal (colisión normativa frente al deber legal de conservación del libro de propietarios y gestión de cartera).

## Arquitectura y Stack Tecnológico
* **Orquestación de Flujos:** n8n (Self-Hosted en Docker) con validación anti-duplicados de webhooks de Meta.
* **Inferencia IA Local:** Ollama (procesamiento local sin exposición de PII a APIs externas).
* **Base de Datos y Auditoría:** PostgreSQL (rco_ph_beta) con tabla inmutable uditoria_logs.
* **Consola de Supervisión HITL:** Aplicación web en Python (consola_beta.py) para revisión jurídica, aprobación o rechazo fundamentado por parte del Oficial de Protección de Datos / Administrador.
* **Canal de Atención y Notificación:** WhatsApp Cloud API (Meta Graph API).

## Estructura del Proyecto
* consola_beta.py: Servidor y consola web HITL (http://localhost:8080).
* db/schema_arco_ph.sql: Esquema relacional de copropiedades, titulares, tickets ARCO y logs de auditoría.
* 
8n_workflows/: Flujos exportados de recepción WhatsApp y notificación de resoluciones HITL.
