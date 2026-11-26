INSERT OR IGNORE INTO parqueaderos_celdas
  (id, copropiedad_id, numero_celda, tipo_celda, titular_id, unidad_inmobiliaria, placa_autorizada, fecha_vencimiento_asignacion, estado_celda)
VALUES
  ('aaaa1111-1111-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'S1-014', 'COMUNAL_ASIGNADO', '33333333-3333-4333-8333-333333333333', 'Torre 2 - Apto 504', 'KLM-456', '2027-01-31', 'ASIGNADO'),
  ('aaaa1111-1111-4111-8111-000000000002', '11111111-1111-4111-8111-111111111111', 'S1-022', 'COMUNAL_ASIGNADO', NULL, NULL, NULL, NULL, 'DISPONIBLE'),
  ('aaaa1111-1111-4111-8111-000000000003', '11111111-1111-4111-8111-111111111111', 'VIS-01', 'VISITANTE', NULL, NULL, NULL, NULL, 'DISPONIBLE'),
  ('aaaa1111-1111-4111-8111-000000000004', '11111111-1111-4111-8111-111111111111', 'VIS-02', 'VISITANTE', '55555555-5555-4555-8555-000000000005', 'Torre 3 - Apto 205', 'RTV-890', '2026-11-26T22:00:00Z', 'OCUPADO_VISITANTE');

INSERT OR IGNORE INTO tickets_parqueaderos
  (id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria, tipo_tramite, placa_solicitada, detalle_solicitud, borrador_respuesta, estado)
VALUES
  ('bbbb1111-1111-4111-8111-000000000001', 'PRK-2026-0011', '11111111-1111-4111-8111-111111111111', '33333333-3333-4333-8333-333333333333', 'Torre 2 - Apto 504', 'CAMBIO_PLACA', 'XYZ-987',
   'Solicito actualizar la placa autorizada en mi celda asignada S1-014 por cambio de vehículo particular. Adjunto tarjeta de propiedad.',
   'Cordial saludo, Unidad Torre 2 - Apto 504. Su solicitud de actualización de placa a XYZ-987 para la celda S1-014 ha sido aprobada y sincronizada en el control de acceso de portería.',
   'PENDIENTE'),

  ('bbbb1111-1111-4111-8111-000000000002', 'PRK-2026-0012', '11111111-1111-4111-8111-111111111111', '55555555-5555-4555-8555-000000000003', 'Torre 2 - Apto 102', 'SOLICITUD_SORTEO', 'JKL-321',
   'Solicito inscripción al sorteo de parqueadero comunal disponible (celda S1-022).',
   'Cordial saludo, Unidad Torre 2 - Apto 102. Conforme al Reglamento de Propiedad Horizontal (Art. 35), para participar en el sorteo de parqueaderos comunales es requisito encontrarse al día en expensas comunes. Actualmente su unidad registra mora vigente.',
   'PENDIENTE');
