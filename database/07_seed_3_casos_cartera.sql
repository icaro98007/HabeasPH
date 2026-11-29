PRAGMA foreign_keys = ON;

-- 1. Registros en cartera_unidades con las columnas exactas del esquema
INSERT OR REPLACE INTO cartera_unidades (
  id, copropiedad_id, titular_id, unidad_inmobiliaria, coeficiente,
  saldo_capital, intereses_mora, multas_pendientes, acuerdo_pago_activo,
  fecha_ultimo_pago, estado_cartera, actualizado_en
)
VALUES
  (
    '88888888-8888-4888-8888-000000000043',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000100',
    'Torre 1 - Apto 601',
    0.0145,
    0, 0, 0, 0,
    date('now', '-5 days'),
    'AL_DIA',
    datetime('now')
  ),
  (
    '88888888-8888-4888-8888-000000000044',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000301',
    'Torre 2 - Apto 204',
    0.0138,
    620000, 145000, 125000, 0,
    date('now', '-65 days'),
    'MORA_CRITICA',
    datetime('now')
  ),
  (
    '88888888-8888-4888-8888-000000000045',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000303',
    'Torre 4 - Apto 202',
    0.0152,
    0, 0, 0, 0,
    date('now', '-3 days'),
    'AL_DIA',
    datetime('now')
  );

-- 2. 3 tickets pendientes en tickets_cartera con las columnas exactas
INSERT OR REPLACE INTO tickets_cartera (
  id, radicado, copropiedad_id, titular_id, unidad_inmobiliaria,
  canal_origen, tipo_solicitud, resumen_anonimizado, borrador_respuesta,
  estado, fecha_radicacion, fecha_limite_sla
)
VALUES
  (
    '99999999-9999-4999-8999-000000000043',
    'CAR-2026-0043',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000100',
    'Torre 1 - Apto 601',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Titular solicita certificado de Paz y Salvo para trámite bancario de refinanciación. Saldo verificado en $0 COP.',
    'Cordial saludo, Unidad Torre 1 - Apto 601. La Administración de Conjunto Residencial Altos del Parque PH certifica que a la fecha su unidad se encuentra AL DÍA por concepto de expensas comunes ordinarias y extraordinarias (Ley 675 de 2001).',
    'PENDIENTE',
    datetime('now', '-2 hours'),
    datetime('now', '+46 hours')
  ),
  (
    '99999999-9999-4999-8999-000000000044',
    'CAR-2026-0044',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000301',
    'Torre 2 - Apto 204',
    'EMAIL',
    'PAZ_Y_SALVO',
    'Solicita Paz y Salvo pero registra mora crítica ($890.000 COP total: $620.000 capital + $145.000 mora + $125.000 multas). Se sugiere bloqueo y liquidación.',
    'Cordial saludo, Unidad Torre 2 - Apto 204. No es posible expedir certificado de Paz y Salvo debido a que la unidad presenta saldo exigible por $890.000 COP (Ley 675 de 2001).',
    'PENDIENTE',
    datetime('now', '-1 hours'),
    datetime('now', '+24 hours')
  ),
  (
    '99999999-9999-4999-8999-000000000045',
    'CAR-2026-0045',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-000000000303',
    'Torre 4 - Apto 202',
    'WHATSAPP',
    'ESTADO_CUENTA',
    'Solicita certificación de estado de cuenta a la fecha para entrega de inmueble. Unidad al día ($0 COP).',
    'Cordial saludo, Unidad Torre 4 - Apto 202. Se remite estado de cuenta financiero actualizado con saldo $0 COP (AL DÍA) bajo estándares Zero-PII.',
    'PENDIENTE',
    datetime('now'),
    datetime('now', '+72 hours')
  );
