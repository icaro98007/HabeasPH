PRAGMA foreign_keys = ON;

INSERT OR REPLACE INTO cartera_unidades (
  id, copropiedad_id, titular_id, unidad_inmobiliaria, coeficiente,
  saldo_capital, intereses_mora, multas_pendientes, acuerdo_pago_activo,
  fecha_ultimo_pago, estado_cartera, actualizado_en
)
VALUES
  (
    '88888888-8888-4888-8888-000000000051',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000100',
    'Torre 1 - Apto 601',
    0.0145,
    0, 0, 0, 0,
    date('now', '-4 days'),
    'AL_DIA',
    datetime('now')
  ),
  (
    '88888888-8888-4888-8888-000000000052',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000301',
    'Torre 2 - Apto 204',
    0.0138,
    620000, 145000, 125000, 0,
    date('now', '-68 days'),
    'MORA_CRITICA',
    datetime('now')
  ),
  (
    '88888888-8888-4888-8888-000000000053',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000302',
    'Torre 3 - Apto 401',
    0.0129,
    290000, 55000, 0, 0,
    date('now', '-25 days'),
    'MORA_TEMPRANA',
    datetime('now')
  ),
  (
    '88888888-8888-4888-8888-000000000054',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000303',
    'Torre 4 - Apto 202',
    0.0152,
    420000, 0, 0, 1,
    date('now', '-10 days'),
    'MORA_TEMPRANA',
    datetime('now')
  ),
  (
    '88888888-8888-4888-8888-000000000055',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000099',
    'Torre 2 - Apto 504',
    0.0141,
    0, 0, 0, 0,
    date('now', '-2 days'),
    'AL_DIA',
    datetime('now')
  );

INSERT OR REPLACE INTO tickets_cartera (
  id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria,
  canal_origen, tipo_solicitud, resumen_anonimizado, borrador_respuesta,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES
  (
    '99999999-9999-4999-8999-000000000051',
    'CAR-2026-0051',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000100',
    'Torre 1 - Apto 601',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Solicita certificado de Paz y Salvo para trámite de crédito hipotecario. Saldo verificado en $0 COP (AL DIA).',
    'Cordial saludo, Unidad Torre 1 - Apto 601. La Administración certifica que a la fecha la unidad se encuentra AL DIA por concepto de expensas comunes (Ley 675 de 2001).',
    'PENDIENTE',
    datetime('now', '-5 hours'),
    datetime('now', '+43 hours')
  ),
  (
    '99999999-9999-4999-8999-000000000052',
    'CAR-2026-0052',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000301',
    'Torre 2 - Apto 204',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Solicita Paz y Salvo pero presenta mora critica por $890.000 COP ($620.000 capital + $145.000 mora + $125.000 multas).',
    'Cordial saludo, Unidad Torre 2 - Apto 204. No procede expedir Paz y Salvo mientras exista saldo exigible por $890.000 COP conforme al reglamento y la Ley 675 de 2001.',
    'PENDIENTE',
    datetime('now', '-4 hours'),
    datetime('now', '+20 hours')
  ),
  (
    '99999999-9999-4999-8999-000000000053',
    'CAR-2026-0053',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000302',
    'Torre 3 - Apto 401',
    'WHATSAPP',
    'ESTADO_CUENTA',
    'Solicita estado de cuenta detallado. Registra mora temprana por $345.000 COP ($290.000 capital + $55.000 intereses).',
    'Cordial saludo, Unidad Torre 3 - Apto 401. Se remite estado de cuenta con saldo total de $345.000 COP en mora temprana para gestion de pago.',
    'PENDIENTE',
    datetime('now', '-3 hours'),
    datetime('now', '+45 hours')
  ),
  (
    '99999999-9999-4999-8999-000000000054',
    'CAR-2026-0054',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000303',
    'Torre 4 - Apto 202',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Solicita Paz y Salvo; registra acuerdo de pago activo con saldo remanente de $420.000 COP.',
    'Cordial saludo, Unidad Torre 4 - Apto 202. Se informa que la unidad mantiene acuerdo de pago activo por $420.000 COP; el Paz y Salvo definitivo aplica al cancelar el saldo pactado.',
    'PENDIENTE',
    datetime('now', '-2 hours'),
    datetime('now', '+46 hours')
  ),
  (
    '99999999-9999-4999-8999-000000000055',
    'CAR-2026-0055',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000099',
    'Torre 2 - Apto 504',
    'WHATSAPP',
    'ESTADO_CUENTA',
    'Solicita certificacion de estado de cuenta al dia para archivo personal. Saldo total $0 COP.',
    'Cordial saludo, Unidad Torre 2 - Apto 504. Se certifica estado de cuenta con saldo $0 COP (AL DIA) bajo criterios Zero-PII.',
    'PENDIENTE',
    datetime('now', '-1 hours'),
    datetime('now', '+71 hours')
  );
