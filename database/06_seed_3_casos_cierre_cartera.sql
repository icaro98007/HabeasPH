PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO copropiedades (id, nit, nombre, estado)
VALUES ('11111111-1111-4111-8111-111111111111', '900123456-7', 'Conjunto Residencial Altos del Parque PH', 1);

-- Titular Caso 1: Propietario con cartera en mora (Torre 2 - Apto 204)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000301',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345301', 'Camilo Andrés Mejía Prieto',
  'Torre 2 - Apto 204', 'PROPIETARIO', 'hge1232009@gmail.com', '573105550301', 1,
  '{"placa_vehiculo":"CAR-301","biometria_porteria":true,"estado_cartera":"EN_MORA","saldo_adeudado":890000,"concepto_deuda":"Cuotas de administración (2 meses)","autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=CamiloMejia&backgroundColor=fffafa',
  datetime('now')
);

-- Titular Caso 2: Residente al día en cartera (Torre 3 - Apto 401)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000302',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345302', 'Valentina Sofía Restrepo Gil',
  'Torre 3 - Apto 401', 'RESIDENTE', 'hge1232009@gmail.com', '573105550302', 0,
  '{"placa_vehiculo":"VAL-302","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=ValentinaRestrepo&backgroundColor=eef6f3',
  datetime('now')
);

-- Titular Caso 3: Propietario al día para prueba de cierre y correo (Torre 4 - Apto 202)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000303',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345303', 'Mateo Nicolás Forero Pardo',
  'Torre 4 - Apto 202', 'PROPIETARIO', 'hge1232009@gmail.com', '573105550303', 0,
  '{"placa_vehiculo":"MAT-303","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=MateoForero&backgroundColor=eef6f3',
  datetime('now')
);

-- Ticket 1: Solicitud de supresión total estando en mora (debe rechazar supresión total por Ley 675)
INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000301',
  'ARCO-2026-000301',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000301',
  'EMAIL',
  '573105550301',
  'SUPRESION',
  'Solicito eliminar por completo mi registro y datos de cartera de la base de datos de la copropiedad.',
  'ABIERTO',
  datetime('now', '-2 days'),
  datetime('now', '+8 days')
);

-- Ticket 2: Supresión de datos secundarios manteniendo registro base (cartera al día)
INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000302',
  'ARCO-2026-000302',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000302',
  'EMAIL',
  '573105550302',
  'SUPRESION',
  'Estando al día con la administración, solicito suprimir mi biometría en portería y placa vehicular de bases secundarias.',
  'ABIERTO',
  datetime('now', '-1 days'),
  datetime('now', '+10 days')
);

-- Ticket 3: Rectificación y cierre con notificación por correo
INSERT OR IGNORE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, tipo_solicitud, descripcion_solicitud,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '77777777-7777-4777-8777-000000000303',
  'ARCO-2026-000303',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000303',
  'EMAIL',
  '573105550303',
  'RECTIFICACION',
  'Solicito rectificar mi teléfono de contacto y confirmar por correo el cierre de mi solicitud.',
  'ABIERTO',
  datetime('now', '-1 days'),
  datetime('now', '+12 days')
);
