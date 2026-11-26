-- Query Rama TRUE (APLICAR_BD_TITULAR) en n8n -> Execute a SQL query
WITH params AS (
  SELECT
    '{{ String($json.body.radicado || "").trim().replace(/'/g, "''") }}' AS radicado,
    '{{ String($json.body.accion_bd || "NINGUNA").trim().replace(/'/g, "''") }}' AS accion_bd,
    regexp_replace('{{ String($json.body.nuevo_telefono || "").trim() }}', '\D', '', 'g') AS tel_digits,
    '{{ String($json.body.nueva_placa || "").trim().toUpperCase().replace(/'/g, "''") }}' AS nueva_placa,
    '{{ String($json.body.nuevo_correo || "").trim().replace(/'/g, "''") }}' AS nuevo_correo
),
tel_norm AS (
  SELECT
    CASE
      WHEN tel_digits = '' THEN ''
      WHEN length(tel_digits) = 10 THEN '57' || tel_digits
      ELSE tel_digits
    END AS telefono_57
  FROM params
),
t_ref AS (
  SELECT ta.titular_id
  FROM tickets_arco ta
  CROSS JOIN params p
  WHERE ta.radicado = p.radicado
  LIMIT 1
),
titular_actualizado AS (
  UPDATE titulares t
  SET
    telefono_whatsapp = CASE
      WHEN p.accion_bd = 'RECTIFICAR_DATOS' AND tn.telefono_57 <> ''
      THEN tn.telefono_57
      ELSE t.telefono_whatsapp
    END,
    email = CASE
      WHEN p.accion_bd = 'RECTIFICAR_DATOS' AND p.nuevo_correo <> ''
      THEN p.nuevo_correo
      ELSE t.email
    END,
    datos_almacenados = CASE
      WHEN p.accion_bd = 'RECTIFICAR_DATOS' THEN
        COALESCE(t.datos_almacenados, '{}'::jsonb)
        || CASE WHEN tn.telefono_57 <> ''
                THEN jsonb_build_object('telefono', tn.telefono_57)
                ELSE '{}'::jsonb END
        || CASE WHEN p.nueva_placa <> ''
                THEN jsonb_build_object('placa_vehiculo', p.nueva_placa)
                ELSE '{}'::jsonb END
      WHEN p.accion_bd = 'SUPRIMIR_SECUNDARIOS' THEN
        COALESCE(t.datos_almacenados, '{}'::jsonb) || '{"biometria_porteria": false}'::jsonb
      ELSE COALESCE(t.datos_almacenados, '{}'::jsonb)
    END,
    estado_dato = CASE
      WHEN p.accion_bd = 'REVOCAR_AUTORIZACION' THEN 'REVOCADO_COMUNICACIONES'
      WHEN p.accion_bd = 'SUPRIMIR_TITULAR' THEN 'SUPRIMIDO'
      ELSE t.estado_dato
    END,
    actualizado_en = NOW()
  FROM t_ref, params p, tel_norm tn
  WHERE t.id = t_ref.titular_id
  RETURNING t.*
)
SELECT
  'BD_TITULAR_ACTUALIZADA' AS status,
  row_to_json(titular_actualizado.*) AS datos_titular
FROM titular_actualizado;