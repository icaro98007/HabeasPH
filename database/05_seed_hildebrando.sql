PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO copropiedades (id, nit, nombre, estado)
VALUES ('11111111-1111-4111-8111-111111111111', '900123456-7', 'Conjunto Residencial Altos del Parque PH', 1);

INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000100',
  '11111111-1111-4111-8111-111111111111',
  'CC', '80123456', 'Hildebrando Gómez',
  'Torre 1 - Apto 601', 'PROPIETARIO', 'hge1232009@gmail.com', '573106999971', 0,
  '{"placa_vehiculo":"HGE-202","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=HildebrandoGomez&backgroundColor=eef6f3',
  datetime('now')
);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000100',
  'ARCO-2026-000200',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000100',
  'EMAIL',
  '573106999971',
  'SUPRESION',
  'Solicito la supresión de mis datos biométricos en portería y confirmación por correo electrónico.',
  'ABIERTO',
  datetime('now', '-1 days'),
  datetime('now', '+11 days')
);
