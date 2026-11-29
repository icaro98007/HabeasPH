PRAGMA foreign_keys = ON;

-- ============================================================================
-- LOTE DE PRUEBA: PARQUEADEROS (celdas + tickets) Y DESPACHO ARCO (tickets_arco)
-- ============================================================================

-- 1. Celdas de parqueadero
INSERT OR REPLACE INTO parqueaderos_celdas (
  id, copropiedad_id, numero_celda, tipo_celda, titular_id,
  unidad_inmobiliaria, placa_autorizada, fecha_vencimiento_asignacion,
  estado_celda, actualizado_en
)
VALUES
  (
    'pc111111-1111-4111-8111-000000000301',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'S1-011',
    'COMUNAL_ASIGNADO',
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 1 - Apto 301',
    'ABC-123',
    date('now', '+180 days'),
    'ASIGNADO',
    datetime('now')
  ),
  (
    'pc111111-1111-4111-8111-000000000302',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'S1-012',
    'COMUNAL_ASIGNADO',
    NULL,
    NULL,
    NULL,
    NULL,
    'DISPONIBLE',
    datetime('now')
  ),
  (
    'pc111111-1111-4111-8111-000000000303',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'VIS-03',
    'VISITANTE',
    NULL,
    NULL,
    NULL,
    NULL,
    'DISPONIBLE',
    datetime('now')
  ),
  (
    'pc111111-1111-4111-8111-000000000304',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'M1-005',
    'MOTO',
    NULL,
    NULL,
    NULL,
    NULL,
    'MANTENIMIENTO',
    datetime('now')
  );

-- 2. Solicitudes de parqueaderos
INSERT OR REPLACE INTO tickets_parqueaderos (
  id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria,
  tipo_tramite, placa_solicitada, detalle_solicitud, borrador_respuesta,
  estado, fecha_radicacion
)
VALUES
  (
    'tp111111-1111-4111-8111-000000000301',
    'PRK-2026-0301',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 1 - Apto 301',
    'CAMBIO_PLACA',
    'XYZ-789',
    'Solicita actualización de placa autorizada en celda S1-011 de ABC-123 a XYZ-789 por cambio de vehículo.',
    'Aprobado cambio de placa a XYZ-789 en celda S1-011 y registro del titular. Se notifica a portería.',
    'PENDIENTE',
    datetime('now', '-2 hours')
  ),
  (
    'tp111111-1111-4111-8111-000000000302',
    'PRK-2026-0302',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 1 LIMIT 1), (SELECT id FROM titulares LIMIT 1 OFFSET 1)),
    'Torre 2 - Apto 304',
    'SOLICITUD_SORTEO',
    'DEF-456',
    'Solicita cupo en asignación / sorteo de celda comunal para vehículo placa DEF-456.',
    'No procede asignación por restricción de cartera en mora según el Reglamento de Propiedad Horizontal.',
    'PENDIENTE',
    datetime('now', '-4 hours')
  ),
  (
    'tp111111-1111-4111-8111-000000000303',
    'PRK-2026-0303',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1 OFFSET 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 3 - Apto 602',
    'AUTORIZACION_VISITANTE',
    'JKL-321',
    'Solicita autorización de parqueadero visitante para vehículo JKL-321 por mantenimiento locativo programado.',
    'Autorizado ingreso de vehículo visitante JKL-321 en celda de visitantes disponible.',
    'PENDIENTE',
    datetime('now', '-30 minutes')
  );

-- 3. Casos de Despacho ARCO (CONSULTA, ACTUALIZACION, SUPRESION, REVOCATORIA)
INSERT OR REPLACE INTO tickets_arco (
  id, radicado, copropiedad_id, titular_id, canal_origen,
  telefono_solicitante, es_apoderado, identidad_verificada,
  tipo_solicitud, descripcion_solicitud, estado,
  fecha_radicacion, fecha_limite_sla
)
VALUES
  (
    'ta111111-1111-4111-8111-000000000401',
    'ARCO-2026-0401',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares LIMIT 1), '55555555-5555-4555-8555-000000000001'),
    'EMAIL',
    '573106999971',
    0,
    1,
    'CONSULTA',
    'Solicito conocer qué datos personales, placa y registros de portería reposan en la base de datos de la copropiedad a mi nombre (Art. 14 Ley 1581 de 2012).',
    'PENDIENTE_APROBACION_LIDER',
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-5 days'),
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+5 days')
  ),
  (
    'ta111111-1111-4111-8111-000000000402',
    'ARCO-2026-0402',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares LIMIT 1 OFFSET 1), (SELECT id FROM titulares LIMIT 1)),
    'WHATSAPP',
    '573158429011',
    0,
    1,
    'ACTUALIZACION',
    'Solicito rectificar mi número celular y placa vehicular en el censo de la copropiedad para notificaciones de portería (Art. 15 Ley 1581).',
    'PENDIENTE_APROBACION_LIDER',
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-8 days'),
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+1 day')
  ),
  (
    'ta111111-1111-4111-8111-000000000403',
    'ARCO-2026-0403',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares LIMIT 1), '55555555-5555-4555-8555-000000000001'),
    'EMAIL',
    '573106999971',
    0,
    1,
    'REVOCATORIA',
    'Revoco la autorización para mensajes promocionales o circulares no exigidas por Ley 675; mantengo canales oficiales de administración.',
    'PENDIENTE_APROBACION_LIDER',
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 days'),
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+13 days')
  ),
  (
    'ta111111-1111-4111-8111-000000000404',
    'ARCO-2026-0404',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 1 LIMIT 1), (SELECT id FROM titulares LIMIT 1)),
    'WHATSAPP',
    '573001112233',
    0,
    1,
    'SUPRESION',
    'Solicito eliminar todos mis datos personales y registros de cartera de la base de datos de la copropiedad.',
    'EN_GESTION',
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day'),
    strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+14 days')
  );
