PRAGMA foreign_keys = ON;

-- 1. COPROPIEDADES
CREATE TABLE IF NOT EXISTS copropiedades (
    id TEXT PRIMARY KEY,
    nit TEXT NOT NULL UNIQUE,
    nombre TEXT NOT NULL,
    estado INTEGER NOT NULL DEFAULT 1 CHECK (estado IN (0, 1)),
    creado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 2. EQUIPO KPO (Líderes y Analistas)
CREATE TABLE IF NOT EXISTS equipo_kpo (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    whatsapp TEXT,
    rol TEXT NOT NULL CHECK (rol IN ('LIDER', 'ANALISTA')),
    activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
    tickets_activos INTEGER NOT NULL DEFAULT 0
);

-- 3. ASIGNACION COPROPIEDAD
CREATE TABLE IF NOT EXISTS asignacion_copropiedad (
    equipo_id TEXT NOT NULL,
    copropiedad_id TEXT NOT NULL,
    PRIMARY KEY (equipo_id, copropiedad_id),
    FOREIGN KEY (equipo_id) REFERENCES equipo_kpo(id) ON DELETE CASCADE,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id) ON DELETE CASCADE
);

-- 4. TITULARES
CREATE TABLE IF NOT EXISTS titulares (
    id TEXT PRIMARY KEY,
    copropiedad_id TEXT NOT NULL,
    tipo_documento TEXT NOT NULL,
    numero_documento TEXT NOT NULL,
    nombre_completo TEXT NOT NULL,
    unidad_inmobiliaria TEXT,
    calidad TEXT CHECK (calidad IN ('PROPIETARIO', 'ARRENDATARIO', 'RESIDENTE', 'PROVEEDOR', 'VISITANTE')),
    correo TEXT,
    telefono_whatsapp TEXT NOT NULL,
    tiene_cartera_mora INTEGER NOT NULL DEFAULT 0 CHECK (tiene_cartera_mora IN (0, 1)),
    datos_almacenados TEXT NOT NULL DEFAULT '{}', -- JSON serializado
    estado_dato TEXT NOT NULL DEFAULT 'ACTIVO' CHECK (estado_dato IN ('ACTIVO', 'BLOQUEADO', 'SUPRIMIDO')),
    actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    UNIQUE (copropiedad_id, numero_documento),
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id)
);

-- 5. AUTORIZACIONES (Ley 1581 de 2012)
CREATE TABLE IF NOT EXISTS autorizaciones (
    id TEXT PRIMARY KEY,
    titular_id TEXT NOT NULL,
    existe_autorizacion INTEGER NOT NULL CHECK (existe_autorizacion IN (0, 1)),
    fecha_obtencion TEXT,
    medio_obtencion TEXT,
    evidencia_url TEXT,
    finalidades TEXT NOT NULL DEFAULT '[]', -- Arreglo JSON serializado
    estado TEXT NOT NULL DEFAULT 'VIGENTE' CHECK (estado IN ('VIGENTE', 'REVOCADA')),
    FOREIGN KEY (titular_id) REFERENCES titulares(id)
);

-- 6. TICKETS ARCO
CREATE TABLE IF NOT EXISTS tickets_arco (
    id TEXT PRIMARY KEY,
    radicado TEXT NOT NULL UNIQUE,
    copropiedad_id TEXT NOT NULL,
    titular_id TEXT,
    canal_origen TEXT NOT NULL DEFAULT 'WHATSAPP',
    telefono_solicitante TEXT NOT NULL,
    es_apoderado INTEGER NOT NULL DEFAULT 0 CHECK (es_apoderado IN (0, 1)),
    documento_poder_url TEXT,
    identidad_verificada INTEGER NOT NULL DEFAULT 0 CHECK (identidad_verificada IN (0, 1)),
    tipo_solicitud TEXT NOT NULL CHECK (tipo_solicitud IN ('CONSULTA', 'ACTUALIZACION', 'RECTIFICACION', 'SUPRESION', 'REVOCATORIA')),
    descripcion_solicitud TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'ABIERTO' CHECK (estado IN ('ABIERTO', 'EN_GESTION', 'PENDIENTE_APROBACION_LIDER', 'RESUELTO', 'RECHAZADO_LEGAL')),
    asignado_a TEXT,
    fecha_radicacion TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    fecha_limite_sla TEXT NOT NULL,
    fecha_cierre TEXT,
    respuesta_final TEXT,
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id),
    FOREIGN KEY (titular_id) REFERENCES titulares(id),
    FOREIGN KEY (asignado_a) REFERENCES equipo_kpo(id)
);

-- 7. AUDITORIA LOGS (Inmutable)
CREATE TABLE IF NOT EXISTS auditoria_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id TEXT,
    copropiedad_id TEXT,
    actor_tipo TEXT NOT NULL CHECK (actor_tipo IN ('AGENTE_IA', 'ANALISTA', 'LIDER', 'SISTEMA')),
    actor_id TEXT NOT NULL,
    accion TEXT NOT NULL,
    detalle TEXT NOT NULL DEFAULT '{}', -- JSON serializado
    creado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    FOREIGN KEY (ticket_id) REFERENCES tickets_arco(id),
    FOREIGN KEY (copropiedad_id) REFERENCES copropiedades(id)
);

-- TRIGGERS DE INMUTABILIDAD EN AUDITORIA (Equivalente D1/SQLite)
CREATE TRIGGER IF NOT EXISTS trg_bloquear_update_logs
BEFORE UPDATE ON auditoria_logs
BEGIN
    SELECT RAISE(ABORT, 'SEGURIDAD: Los registros de auditoria_logs son inmutables.');
END;

CREATE TRIGGER IF NOT EXISTS trg_bloquear_delete_logs
BEFORE DELETE ON auditoria_logs
BEGIN
    SELECT RAISE(ABORT, 'SEGURIDAD: Los registros de auditoria_logs son inmutables.');
END;

-- INDICES PARA CONSULTAS RAPIDAS EN PANEL Y API
CREATE INDEX IF NOT EXISTS idx_titulares_copropiedad_tel ON titulares(copropiedad_id, telefono_whatsapp);
CREATE INDEX IF NOT EXISTS idx_tickets_copropiedad_estado ON tickets_arco(copropiedad_id, estado);
CREATE INDEX IF NOT EXISTS idx_tickets_sla ON tickets_arco(fecha_limite_sla);
CREATE INDEX IF NOT EXISTS idx_auditoria_ticket ON auditoria_logs(ticket_id, creado_en);