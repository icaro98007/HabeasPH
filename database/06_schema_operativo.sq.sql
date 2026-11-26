-- =========================================================
-- 06_schema_operativo.sql
-- Módulos: Cartera/Paz y Salvos + Quejas/PQR/Convivencia
-- Alineado con Ley 675 de 2001 y Ley 1581 de 2012
-- =========================================================

CREATE TABLE IF NOT EXISTS cartera_unidades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    copropiedad_id INTEGER NOT NULL,
    titular_id INTEGER NOT NULL,
    unidad_inmobiliaria TEXT NOT NULL,
    coeficiente REAL DEFAULT 0.0,
    saldo_capital INTEGER DEFAULT 0,
    intereses_mora INTEGER DEFAULT 0,
    multas_pendientes INTEGER DEFAULT 0,
    acuerdo_pago_activo INTEGER DEFAULT 0,
    fecha_ultimo_pago TEXT,
    estado_cartera TEXT DEFAULT 'AL_DIA'
        CHECK(estado_cartera IN ('AL_DIA', 'MORA_TEMPRANA', 'MORA_CRITICA', 'COBRO_JURIDICO')),
    actualizado_en TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id),
    FOREIGN KEY (titular_id) REFERENCES titulares(id)
);

CREATE TABLE IF NOT EXISTS tickets_cartera (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    radicado TEXT UNIQUE NOT NULL,
    copropiedad_id INTEGER NOT NULL,
    titular_id INTEGER NOT NULL,
    unidad_inmobiliaria TEXT NOT NULL,
    canal_origen TEXT DEFAULT 'WHATSAPP'
        CHECK(canal_origen IN ('WHATSAPP', 'EMAIL', 'WEB')),
    tipo_solicitud TEXT NOT NULL
        CHECK(tipo_solicitud IN ('ESTADO_CUENTA', 'PAZ_Y_SALVO', 'SOPORTE_PAGO', 'ACUERDO_PAGO')),
    resumen_anonimizado TEXT NOT NULL,
    borrador_respuesta TEXT,
    estado TEXT DEFAULT 'PENDIENTE'
        CHECK(estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO_LEGAL')),
    fecha_radicacion TEXT DEFAULT CURRENT_TIMESTAMP,
    fecha_limite_sla TEXT,
    fecha_cierre TEXT,
    respuesta_final TEXT,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id),
    FOREIGN KEY (titular_id) REFERENCES titulares(id)
);

CREATE TABLE IF NOT EXISTS tickets_convivencia (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    radicado TEXT UNIQUE NOT NULL,
    copropiedad_id INTEGER NOT NULL,
    denunciante_titular_id INTEGER,
    unidad_reportada TEXT,
    categoria TEXT NOT NULL
        CHECK(categoria IN ('RUIDO', 'MASCOTAS', 'PARQUEADERO', 'FILTRACIONES', 'OBRAS', 'ZONAS_COMUNES', 'OTRO')),
    severidad TEXT DEFAULT 'MEDIA'
        CHECK(severidad IN ('BAJA', 'MEDIA', 'ALTA', 'URGENTE')),
    articulo_rph_citado TEXT,
    descripcion_hechos TEXT NOT NULL,
    borrador_notificacion_infractor TEXT,
    borrador_respuesta_denunciante TEXT,
    estado TEXT DEFAULT 'PENDIENTE'
        CHECK(estado IN ('PENDIENTE', 'NOTIFICADO', 'ESCALADO_COMITE', 'CERRADO')),
    fecha_radicacion TEXT DEFAULT CURRENT_TIMESTAMP,
    fecha_limite_sla TEXT,
    fecha_cierre TEXT,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id),
    FOREIGN KEY (denunciante_titular_id) REFERENCES titulares(id)
);