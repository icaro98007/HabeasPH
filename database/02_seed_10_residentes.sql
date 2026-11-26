PRAGMA foreign_keys = ON;

-- Asegura que exista la copropiedad base de la demo
INSERT OR IGNORE INTO copropiedades (id, nit, nombre, estado)
VALUES ('11111111-1111-4111-8111-111111111111', '900123456-7', 'Conjunto Residencial Altos del Parque PH', 1);

-- 1. Propietaria al día (Torre 1 - Apto 201)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000001',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345001', 'Carolina Andrea Gómez Rojas',
  'Torre 1 - Apto 201', 'PROPIETARIO', 'carolina.gomez@ejemplo.com', '573102451101', 0,
  '{"placa_vehiculo":"JKL-412","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=CarolinaGomez&backgroundColor=eef6f3',
  datetime('now')
);

-- 2. Arrendatario al día (Torre 1 - Apto 403)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000002',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345002', 'Andrés Felipe Castro Bernal',
  'Torre 1 - Apto 403', 'ARRENDATARIO', 'andres.castro@ejemplo.com', '573115892202', 0,
  '{"placa_vehiculo":"MNP-789","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=AndresCastro&backgroundColor=eef6f3',
  datetime('now')
);

-- 3. Propietario en mora (Torre 2 - Apto 102)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000003',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345003', 'Mauricio Alejandro Ortiz Peña',
  'Torre 2 - Apto 102', 'PROPIETARIO', 'mauricio.ortiz@ejemplo.com', '573127413303', 1,
  '{"placa_vehiculo":"QRS-204","biometria_porteria":true,"estado_cartera":"EN_MORA","saldo_adeudado":640000,"dias_mora":45,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=MauricioOrtiz&backgroundColor=fffafa',
  datetime('now')
);

-- 4. Residente al día (Torre 2 - Apto 301)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000004',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345004', 'Diana Marcela Vargas Suárez',
  'Torre 2 - Apto 301', 'RESIDENTE', 'diana.vargas@ejemplo.com', '573138524404', 0,
  '{"biometria_porteria":false,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":false}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=DianaVargas&backgroundColor=eef6f3',
  datetime('now')
);

-- 5. Propietaria al día (Torre 3 - Apto 205)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000005',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345005', 'Paola Andrea Herrera Díaz',
  'Torre 3 - Apto 205', 'PROPIETARIO', 'paola.herrera@ejemplo.com', '573149635505', 0,
  '{"placa_vehiculo":"TUV-551","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=PaolaHerrera&backgroundColor=eef6f3',
  datetime('now')
);

-- 6. Arrendataria al día (Torre 3 - Apto 602)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000006',
  '11111111-1111-4111-8111-111111111111',
  'CE', '409876006', 'Javier Alejandro Morales Ríos',
  'Torre 3 - Apto 602', 'ARRENDATARIO', 'javier.morales@ejemplo.com', '573152146606', 0,
  '{"placa_vehiculo":"WXY-819","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=JavierMorales&backgroundColor=eef6f3',
  datetime('now')
);

-- 7. Propietario en mora (Torre 4 - Apto 104)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000007',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345007', 'Ricardo José Salamanca Cruz',
  'Torre 4 - Apto 104', 'PROPIETARIO', 'ricardo.salamanca@ejemplo.com', '573163257707', 1,
  '{"placa_vehiculo":"ZAB-309","biometria_porteria":false,"estado_cartera":"EN_MORA","saldo_adeudado":1120000,"dias_mora":90,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=RicardoSalamanca&backgroundColor=fffafa',
  datetime('now')
);

-- 8. Residente al día (Torre 4 - Apto 501)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000008',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345008', 'Sandra Patricia León Cortés',
  'Torre 4 - Apto 501', 'RESIDENTE', 'sandra.leon@ejemplo.com', '573174368808', 0,
  '{"biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=SandraLeon&backgroundColor=eef6f3',
  datetime('now')
);

-- 9. Propietaria al día (Torre 5 - Apto 302)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000009',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345009', 'Lucía Fernanda Ospina Mejía',
  'Torre 5 - Apto 302', 'PROPIETARIO', 'lucia.ospina@ejemplo.com', '573185479909', 0,
  '{"placa_vehiculo":"CDE-642","biometria_porteria":true,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=LuciaOspina&backgroundColor=eef6f3',
  datetime('now')
);

-- 10. Arrendatario al día (Torre 5 - Apto 704)
INSERT OR IGNORE INTO titulares (
  id, copropiedad_id, tipo_documento, numero_documento, nombre_completo,
  unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora,
  datos_almacenados, estado_dato, foto_url, actualizado_en
)
VALUES (
  '55555555-5555-4555-8555-000000000010',
  '11111111-1111-4111-8111-111111111111',
  'CC', '1012345010', 'Diego Armando Quintero Galindo',
  'Torre 5 - Apto 704', 'ARRENDATARIO', 'diego.quintero@ejemplo.com', '573206580010', 0,
  '{"placa_vehiculo":"FGH-915","biometria_porteria":false,"estado_cartera":"AL_DIA","saldo_adeudado":0,"autorizacion_comunicaciones":true}',
  'ACTIVO',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=DiegoQuintero&backgroundColor=eef6f3',
  datetime('now')
);