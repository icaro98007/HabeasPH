-- Saldos vinculados a titulares reales de Altos del Parque PH
INSERT INTO cartera_unidades (id, copropiedad_id, titular_id, unidad_inmobiliaria, coeficiente, saldo_capital, intereses_mora, multas_pendientes, acuerdo_pago_activo, fecha_ultimo_pago, estado_cartera)
VALUES
('77777777-7777-4777-8777-000000000001', '11111111-1111-4111-8111-111111111111', '33333333-3333-4333-8333-333333333333', 'Torre 2 - Apto 504', 0.0145, 0, 0, 0, 0, '2026-11-05', 'AL_DIA'),
('77777777-7777-4777-8777-000000000002', '11111111-1111-4111-8111-111111111111', '55555555-5555-4555-8555-000000000003', 'Torre 2 - Apto 102', 0.0152, 540000, 38900, 120000, 0, '2026-08-14', 'MORA_CRITICA'),
('77777777-7777-4777-8777-000000000003', '11111111-1111-4111-8111-111111111111', '55555555-5555-4555-8555-000000000007', 'Torre 4 - Apto 104', 0.0148, 270000, 9400, 0, 1, '2026-10-20', 'MORA_TEMPRANA');

-- Tickets HITL de Cartera listos para validar en /panel_cartera_hitl
INSERT INTO tickets_cartera (id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria, canal_origen, tipo_solicitud, resumen_anonimizado, borrador_respuesta, estado, fecha_limite_sla)
VALUES
('88888888-8888-4888-8888-000000000001', 'CAR-2026-0041', '11111111-1111-4111-8111-111111111111', '33333333-3333-4333-8333-333333333333', 'Torre 2 - Apto 504', 'WHATSAPP', 'PAZ_Y_SALVO',
 'Titular solicita certificado de Paz y Salvo para trámite notarial. Saldo verificado en $0 COP.',
 'Cordial saludo, Unidad Torre 2 - Apto 504. La Administración de Conjunto Residencial Altos del Parque PH certifica que a la fecha (26/11/2026) su unidad se encuentra AL DÍA por concepto de expensas comunes ordinarias y extraordinarias (Ley 675 de 2001). Código de validación: PYS-T2504-2026.',
 'PENDIENTE', '2026-11-28T18:00:00Z'),

('88888888-8888-4888-8888-000000000002', 'CAR-2026-0042', '11111111-1111-4111-8111-111111111111', '55555555-5555-4555-8555-000000000003', 'Torre 2 - Apto 102', 'EMAIL', 'ESTADO_CUENTA',
 'Solicita Paz y Salvo pero registra mora crítica ($698.900 COP total). Se bloquea emisión y se remite liquidación.',
 'Cordial saludo, Unidad Torre 2 - Apto 102. No es posible expedir Paz y Salvo debido a que su unidad presenta un saldo pendiente de $698.900 COP (Capital: $540.000 + Intereses mora Art. 30 Ley 675: $38.900 + Multas: $120.000). Una vez acreditado el pago total, procederemos con la emisión.',
 'PENDIENTE', '2026-11-27T17:00:00Z');
