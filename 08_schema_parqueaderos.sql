-- =========================================================
-- 08_schema_parqueaderos.sql
-- Módulo: Gestión de Parqueaderos Comunales y Visitantes
-- =========================================================

CREATE TABLE IF NOT EXISTS parqueaderos_celdas (
    id TEXT PRIMARY KEY,
    copropiedad_id TEXT NOT NULL,
    numero_celda TEXT NOT NULL,             -- Ej: 'S1-014', 'VIS-03'
    tipo_celda TEXT NOT NULL
        CHECK(tipo_celda IN ('COMUNAL_ASIGNADO', 'VISITANTE', 'MOTO', 'PMR')),
    titular_id TEXT,                        -- NULL si está libre o es visitante
    unidad_inmobiliaria TEXT,
    placa_autorizada TEXT,                  -- Ej: 'ABC-123'
    fecha_vencimiento_asignacion TEXT,      -- Para sorteos periódicos (ej. cada 6 meses)
    estado_celda TEXT DEFAULT 'DISPONIBLE'
        CHECK(estado_celda IN ('DISPONIBLE', 'ASIGNADO', 'OCUPADO_VISITANTE', 'MANTENIMIENTO')),
    actualizado_en TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id),
    FOREIGN KEY (titular_id) REFERENCES titulares(id)
);

CREATE TABLE IF NOT EXISTS tickets_parqueaderos (
    id TEXT PRIMARY KEY,
    radicado TEXT UNIQUE NOT NULL,          -- Ej: 'PRK-2026-0011'
    copropiedad_id TEXT NOT NULL,
    titular_id TEXT NOT NULL,
    unidad_inmobiliaria TEXT NOT NULL,
    tipo_tramite TEXT NOT NULL
        CHECK(tipo_tramite IN ('CAMBIO_PLACA', 'SOLICITUD_SORTEO', 'AUTORIZACION_VISITANTE', 'REPORTE_MAL_PARQUEO')),
    placa_solicitada TEXT,
    detalle_solicitud TEXT NOT NULL,
    borrador_respuesta TEXT,
    estado TEXT DEFAULT 'PENDIENTE'
        CHECK(estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO')),
    fecha_radicacion TEXT DEFAULT CURRENT_TIMESTAMP,
    fecha_cierre TEXT,
    respuesta_final TEXT,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id),
    FOREIGN KEY (titular_id) REFERENCES titulares(id)
);
