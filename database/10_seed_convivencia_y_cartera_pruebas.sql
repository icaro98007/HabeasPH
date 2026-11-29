PRAGMA foreign_keys = ON;

-- ============================================================================
-- LOTE DE PRUEBA CORREGIDO: PQR Y CONVIVENCIA + CARTERA
-- Categorías válidas CHECK: RUIDO, MASCOTAS, PARQUEADERO, FILTRACIONES, OBRAS, ZONAS_COMUNES, OTRO
-- ============================================================================

INSERT OR REPLACE INTO tickets_convivencia (
  id, radicado, copropiedad_id, unidad_reportada, categoria, severidad,
  articulo_rph_citado, descripcion_hechos, borrador_notificacion_infractor,
  borrador_respuesta_denunciante, estado, fecha_radicacion, fecha_limite_sla
)
VALUES
  (
    'c0111111-1111-4111-8111-000000000101',
    'CONV-2026-0101',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'Torre 1 - Apto 402',
    'RUIDO',
    'ALTA',
    'Art. 24 RPH · Horarios de descanso y niveles de ruido (Ley 675 de 2001)',
    'Reporte de música a alto volumen y reunión social después de las 11:45 p.m. durante dos noches consecutivas, afectando el descanso de apartamentos contiguos.',
    'Cordial saludo. La Administración se permite recordar el cumplimiento del Art. 24 del Reglamento de Propiedad Horizontal respecto a los niveles de ruido después de las 10:00 p.m., con el fin de garantizar la sana convivencia y el descanso de la comunidad.',
    'Su reporte fue radicado bajo reserva absoluta de su identidad (Ley 1581 de 2012) y se encuentra en gestión preventiva.',
    'PENDIENTE',
    datetime('now', '-3 hours'),
    datetime('now', '+21 hours')
  ),
  (
    'c0111111-1111-4111-8111-000000000102',
    'CONV-2026-0102',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'Torre 2 - Apto 103',
    'MASCOTAS',
    'URGENTE',
    'Art. 31 RPH · Tenencia responsable de mascotas y uso de correa/bozal (Ley 1801 de 2016)',
    'Canino de manejo especial transitando sin correa ni bozal en el hall del primer piso y zona infantil.',
    'Estimado residente: solicitamos dar estricto cumplimiento al Art. 31 del RPH y a la Ley 1801 de 2016, manteniendo siempre su mascota con traílla (y bozal si aplica) en zonas comunes y ascensores.',
    'Agradecemos su reporte. La Administración ha iniciado el requerimiento preventivo manteniendo su identidad protegida.',
    'PENDIENTE',
    datetime('now', '-1 hours'),
    datetime('now', '+11 hours')
  ),
  (
    'c0111111-1111-4111-8111-000000000103',
    'CONV-2026-0103',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'Torre 3 - Apto 205',
    'PARQUEADERO',
    'MEDIA',
    'Art. 42 RPH · Uso exclusivo de celdas de visitantes',
    'Vehículo particular del residente estacionado de forma permanente durante más de 48 horas en la celda de visitantes V-04.',
    'Cordial saludo. Recordamos que las celdas de visitantes son de uso temporal exclusivo para terceros (Art. 42 RPH). Agradecemos retirar el vehículo a su celda privada o externa.',
    'Su solicitud ha sido recibida y está siendo verificada con minuta de portería bajo reserva de identidad.',
    'PENDIENTE',
    datetime('now', '-6 hours'),
    datetime('now', '+42 hours')
  ),
  (
    'c0111111-1111-4111-8111-000000000104',
    'CONV-2026-0104',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    'Torre 1 - Apto 501',
    'OBRAS',
    'ALTA',
    'Art. 19 RPH · Horarios autorizados para obras locativas',
    'Uso de taladro percutor y demolición de enchapes un domingo a las 8:30 a.m. sin autorización previa de administración.',
    'Estimado copropietario: conforme al Art. 19 del RPH, las obras locativas solo están permitidas de lunes a viernes de 8:00 a.m. a 5:00 p.m. y sábados hasta la 1:00 p.m. Se solicita suspender trabajos en horarios no autorizados.',
    'Reporte radicado. Se procede a requerir la suspensión inmediata de obra en horario restringido.',
    'PENDIENTE',
    datetime('now', '-2 hours'),
    datetime('now', '+16 hours')
  );

INSERT OR REPLACE INTO cartera_unidades (
  id, copropiedad_id, titular_id, unidad_inmobiliaria, coeficiente,
  saldo_capital, intereses_mora, multas_pendientes, acuerdo_pago_activo,
  fecha_ultimo_pago, estado_cartera, actualizado_en
)
VALUES
  (
    'ca111111-1111-4111-8111-000000000201',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 1 - Apto 301',
    0.0135,
    0, 0, 0, 0,
    date('now', '-2 days'),
    'AL_DIA',
    datetime('now')
  ),
  (
    'ca111111-1111-4111-8111-000000000202',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 1 LIMIT 1), (SELECT id FROM titulares LIMIT 1 OFFSET 1)),
    'Torre 2 - Apto 304',
    0.0142,
    480000, 65000, 120000, 0,
    date('now', '-65 days'),
    'MORA_TEMPRANA',
    datetime('now')
  ),
  (
    'ca111111-1111-4111-8111-000000000203',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1 OFFSET 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 3 - Apto 602',
    0.0150,
    0, 0, 0, 0,
    date('now', '-1 days'),
    'AL_DIA',
    datetime('now')
  ),
  (
    'ca111111-1111-4111-8111-000000000204',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 1 LIMIT 1 OFFSET 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 1 - Apto 104',
    0.0128,
    1250000, 310000, 0, 1,
    date('now', '-110 days'),
    'COBRO_JURIDICO',
    datetime('now')
  );

INSERT OR REPLACE INTO tickets_cartera (
  id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria,
  canal_origen, tipo_solicitud, resumen_anonimizado, borrador_respuesta,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES
  (
    'tc111111-1111-4111-8111-000000000201',
    'CAR-2026-0201',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 1 - Apto 301',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Solicita Certificado de Paz y Salvo para trámite de escrituración y venta del inmueble. Saldo $0 COP.',
    'Trámite notarial / compraventa',
    'PENDIENTE',
    datetime('now', '-40 minutes'),
    datetime('now', '+47 hours')
  ),
  (
    'tc111111-1111-4111-8111-000000000202',
    'CAR-2026-0202',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 1 LIMIT 1), (SELECT id FROM titulares LIMIT 1 OFFSET 1)),
    'Torre 2 - Apto 304',
    'WHATSAPP',
    'PAZ_Y_SALVO',
    'Solicita Paz y Salvo para entrega de inmueble arrendado. Registra saldo exigible de $665.000 COP (capital, mora y multa).',
    'No procede expedición por saldo exigible pendiente.',
    'PENDIENTE',
    datetime('now', '-2 hours'),
    datetime('now', '+22 hours')
  ),
  (
    'tc111111-1111-4111-8111-000000000203',
    'CAR-2026-0203',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 0 LIMIT 1 OFFSET 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 3 - Apto 602',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Solicita Paz y Salvo para trámite bancario y levantamiento de hipoteca. Unidad al día ($0 COP).',
    'Trámite notarial y bancario',
    'PENDIENTE',
    datetime('now', '-15 minutes'),
    datetime('now', '+48 hours')
  ),
  (
    'tc111111-1111-4111-8111-000000000204',
    'CAR-2026-0204',
    COALESCE((SELECT id FROM copropiedades LIMIT 1), '11111111-1111-4111-8111-111111111111'),
    COALESCE((SELECT id FROM titulares WHERE tiene_cartera_mora = 1 LIMIT 1 OFFSET 1), (SELECT id FROM titulares LIMIT 1)),
    'Torre 1 - Apto 104',
    'EMAIL',
    'ESTADO_CUENTA',
    'Solicita estado de cuenta detallado y liquidación de acuerdo de pago vigente ($1.560.000 COP).',
    'Se adjunta estado de cuenta actualizado con desglose de capital e intereses.',
    'PENDIENTE',
    datetime('now', '-5 hours'),
    datetime('now', '+43 hours')
  );
