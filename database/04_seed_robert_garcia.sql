PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO copropiedades (id, nit, nombre, estado)
VALUES ('11111111-1111-4111-8111-111111111111', '900123456-7', 'Conjunto Residencial Altos del Parque PH', 1);

INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000099',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1019876543', 'Robert García',
  'Torre 2 - Apto 504', 'PROPIETARIO', 'robergarciapolka@gmail.com', '573004567890', 0,
  '{"placa_vehiculo":"RBG-777","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=RobertGarcia&backgroundColor=eef6f3',
  datetime('now')
);

INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000099',
  'ARCO-2026-000199',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000099',
  'EMAIL',
  '573004567890',
  'CONSULTA',
  'Solicito conocer mis datos personales registrados en la copropiedad, mi estado de cartera y la supresión de mi huella biométrica en portería.',
  'ABIERTO',
  datetime('now', '-1 days'),
  datetime('now', '+9 days')
);
