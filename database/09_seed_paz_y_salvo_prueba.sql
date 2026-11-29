PRAGMA foreign_keys = ON;

INSERT OR REPLACE INTO cartera_unidades (
  id, copropiedad_id, titular_id, unidad_inmobiliaria, coeficiente,
  saldo_capital, intereses_mora, multas_pendientes, acuerdo_pago_activo,
  fecha_ultimo_pago, estado_cartera, actualizado_en
)
VALUES (
  '88888888-8888-4888-8888-000000000056',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000099',
  'Torre 2 - Apto 504',
  0.0141,
  0, 0, 0, 0,
  date('now', '-1 day'),
  'AL_DIA',
  datetime('now')
);

INSERT OR REPLACE INTO tickets_cartera (
  id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria,
  canal_origen, tipo_solicitud, resumen_anonimizado, borrador_respuesta,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES (
  '99999999-9999-4999-8999-000000000056',
  'CAR-2026-0056',
  '11111111-1111-4111-8111-111111111111',
  '55555555-5555-4555-8555-000000000099',
  'Torre 2 - Apto 504',
  'EMAIL',
  'PAZ_Y_SALVO',
  'Solicita certificado oficial de Paz y Salvo para trámite notarial y compraventa. Saldo $0 COP (AL_DIA).',
  'Certificado de Paz y Salvo expedido a solicitud del interesado para trámite notarial y compraventa.',
  'PENDIENTE',
  datetime('now', '-30 minutes'),
  datetime('now', '+47 hours')
);
