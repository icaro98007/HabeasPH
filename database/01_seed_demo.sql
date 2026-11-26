PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO copropiedades (id, nit, nombre, estado)
VALUES ('11111111-1111-4111-8111-111111111111', '900123456-7', 'Conjunto Residencial Altos del Parque PH', 1);

INSERT OR IGNORE INTO equipo_kpo (id, nombre, correo, whatsapp, rol, activo, tickets_activos)
VALUES ('22222222-2222-4222-8222-222222222222', 'Analista KPO Demo', 'analista.kpo@habeasph.local', '573001112233', 'ANALISTA', 1, 1);

INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato
)
VALUES (
  '33333333-3333-4333-8333-333333333333',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1020304050', 'Carlos Eduardo Mendoza',
  'Torre 2 - Apto 504', 'PROPIETARIO', 'carlos.mendoza@ejemplo.com', '573106999971', 0,
  '{"placa_vehiculo":"ABC-123","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0}',
  'ACTIVO'
);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen, telefono_solicitante,
  tipo_solicitud, descripcion_solicitud, estado, asignado_a, fecha_limite_sla
)
VALUES (
  '44444444-4444-4444-8444-444444444444',
  'ARCO-2026-000101',
  '11111111-1111-4111-8111-111111111111',
  '33333333-3333-4333-8333-333333333333',
  'WHATSAPP', '573106999971',
  'CONSULTA',
  'Solicito conocer los datos personales registrados, mi estado de cartera y la eliminación de datos biométricos en portería.',
  'PENDIENTE_APROBACION_LIDER',
  '22222222-2222-4222-8222-222222222222',
  datetime('now', '+36 hours')
);