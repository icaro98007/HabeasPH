PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO copropiedades (id, nit, nombre, estado)
VALUES ('11111111-1111-4111-8111-111111111111', '900123456-7', 'Conjunto Residencial Altos del Parque PH', 1);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000001',
  'ARCO-2026-000102',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000002',
  'WHATSAPP',
  '573115892202',
  'SUPRESION',
  'Solicito eliminar mi registro biométrico de ingreso peatonal en portería y dejar solo mi tarjeta de acceso como arrendatario del Apto 403.',
  'ABIERTO',
  datetime('now', '-2 days'),
  datetime('now', '+13 days')
);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000002',
  'ARCO-2026-000103',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000003',
  'EMAIL',
  '573127413303',
  'REVOCATORIA',
  'Solicito la supresión total de mis datos personales y de mi unidad Torre 2 - Apto 102 de la base de datos de la administración.',
  'PENDIENTE_APROBACION_LIDER',
  datetime('now', '-12 days'),
  datetime('now', '+30 hours')
);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000003',
  'ARCO-2026-000104',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000005',
  'WHATSAPP',
  '573149635505',
  'RECTIFICACION',
  'Cambié de vehículo y actualicé mi línea celular; solicito rectificar mi placa a ABC-123 y actualizar mi número de contacto.',
  'ABIERTO',
  datetime('now', '-1 days'),
  datetime('now', '+9 days')
);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla, fecha_cierre, respuesta_final
)
VALUES (
  '77777777-7777-4777-8777-000000000004',
  'ARCO-2026-000105',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000009',
  'EMAIL',
  '573185479909',
  'CONSULTA',
  'Solicito copia de los datos personales y autorizaciones registradas a mi nombre en la copropiedad.',
  'RESUELTO',
  datetime('now', '-5 days'),
  datetime('now', '+5 days'),
  datetime('now', '-2 days'),
  'Se entregó reporte completo de datos personales y estado de autorización conforme al artículo 14 de la Ley 1581 de 2012.'
);
