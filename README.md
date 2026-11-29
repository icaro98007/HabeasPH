# HabeasPH · Consola Integral de Propiedad Horizontal y Protección de Datos

Consola operativa y de gobierno de datos para copropiedades en Colombia bajo la **Ley 1581 de 2012** (Habeas Data) y la **Ley 675 de 2001** (Propiedad Horizontal), desplegada en **Cloudflare Workers + D1** con flujo **HITL**, guardas *Zero-PII* y auditoría inmutable **SHA-256**.

## Módulos Operativos
- **Despacho ARCO (Ley 1581):** Consulta (Art. 14), Actualización (Art. 15), Revocatoria y Supresión con validación de deberes legales Ley 675 y Paz y Salvo PDF.
- **Cartera y Paz y Salvo:** Gestión HITL de cartera y validación de mora transversal.
- **PQR y Convivencia (Ley 675):** Atención y cierre trazable de casos de convivencia.
- **Parqueaderos:** Control en tiempo real de celdas y trámites (CAMBIO_PLACA, SOLICITUD_SORTEO, AUTORIZACION_VISITANTE, REPORTE_MAL_PARQUEO).
- **Auditoría Inmutable (SHA-256):** Consulta en tiempo real de uditoria_logs (GET /api/auditoria) con filtro por módulo, búsqueda y copia de sello criptográfico.
- **Copropietarios:** Censo de titulares, unidades y placas autorizadas.

## Despliegue
```powershell
npx wrangler d1 execute habeasph-db --remote --file=./schema.sql
npx wrangler deploy
```
