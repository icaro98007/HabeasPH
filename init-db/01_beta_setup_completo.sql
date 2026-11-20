CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE copropiedades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nit VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    estado BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE equipo_kpo (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) UNIQUE NOT NULL,
    whatsapp VARCHAR(20),
    rol VARCHAR(20) CHECK (rol IN ('LIDER', 'ANALISTA')) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    tickets_activos INT DEFAULT 0
);

CREATE TABLE asignacion_copropiedad (
    equipo_id UUID REFERENCES equipo_kpo(id),
    copropiedad_id UUID REFERENCES copropiedades(id),
    PRIMARY KEY (equipo_id, copropiedad_id)
);

CREATE TABLE titulares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    copropiedad_id UUID REFERENCES copropiedades(id) NOT NULL,
    tipo_documento VARCHAR(10) NOT NULL,
    numero_documento VARCHAR(30) NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    unidad_inmobiliaria VARCHAR(50),
    calidad VARCHAR(30) CHECK (calidad IN ('PROPIETARIO', 'ARRENDATARIO', 'RESIDENTE', 'PROVEEDOR', 'VISITANTE')),
    correo VARCHAR(120),
    telefono_whatsapp VARCHAR(20) NOT NULL,
    tiene_cartera_mora BOOLEAN DEFAULT FALSE,
    datos_almacenados JSONB NOT NULL,
    estado_dato VARCHAR(20) DEFAULT 'ACTIVO' CHECK (estado_dato IN ('ACTIVO', 'BLOQUEADO', 'SUPRIMIDO')),
    actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE (copropiedad_id, numero_documento)
);

CREATE TABLE autorizaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titular_id UUID REFERENCES titulares(id) NOT NULL,
    existe_autorizacion BOOLEAN NOT NULL,
    fecha_obtencion TIMESTAMP WITH TIME ZONE,
    medio_obtencion VARCHAR(50),
    evidencia_url TEXT,
    finalidades TEXT[] NOT NULL,
    estado VARCHAR(20) DEFAULT 'VIGENTE' CHECK (estado IN ('VIGENTE', 'REVOCADA'))
);

CREATE TABLE tickets_arco (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    radicado VARCHAR(25) UNIQUE NOT NULL,
    copropiedad_id UUID REFERENCES copropiedades(id) NOT NULL,
    titular_id UUID REFERENCES titulares(id),
    canal_origen VARCHAR(20) DEFAULT 'WHATSAPP',
    telefono_solicitante VARCHAR(20) NOT NULL,
    es_apoderado BOOLEAN DEFAULT FALSE,
    documento_poder_url TEXT,
    identidad_verificada BOOLEAN DEFAULT FALSE,
    tipo_solicitud VARCHAR(20) CHECK (tipo_solicitud IN ('CONSULTA', 'ACTUALIZACION', 'RECTIFICACION', 'SUPRESION', 'REVOCATORIA')) NOT NULL,
    descripcion_solicitud TEXT NOT NULL,
    estado VARCHAR(30) DEFAULT 'ABIERTO' CHECK (estado IN ('ABIERTO', 'EN_GESTION', 'PENDIENTE_APROBACION_LIDER', 'RESUELTO', 'RECHAZADO_LEGAL')),
    asignado_a UUID REFERENCES equipo_kpo(id),
    fecha_radicacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fecha_limite_sla TIMESTAMP WITH TIME ZONE NOT NULL,
    fecha_cierre TIMESTAMP WITH TIME ZONE,
    respuesta_final TEXT
);

CREATE TABLE auditoria_logs (
    id BIGSERIAL PRIMARY KEY,
    ticket_id UUID REFERENCES tickets_arco(id),
    copropiedad_id UUID REFERENCES copropiedades(id),
    actor_tipo VARCHAR(20) CHECK (actor_tipo IN ('AGENTE_IA', 'ANALISTA', 'LIDER', 'SISTEMA')),
    actor_id VARCHAR(100) NOT NULL,
    accion VARCHAR(100) NOT NULL,
    detalle JSONB NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION bloquear_modificacion_logs()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'SEGURIDAD: Los registros de auditoria_logs son inmutables.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_inmutabilidad_logs
BEFORE UPDATE OR DELETE ON auditoria_logs
FOR EACH ROW EXECUTE FUNCTION bloquear_modificacion_logs();

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'agente_n8n_ro') THEN
        CREATE ROLE agente_n8n_ro WITH LOGIN PASSWORD 'ClaveSeguraN8N_2026!';
    END IF;
END
$$;

GRANT CONNECT ON DATABASE arco_ph_beta TO agente_n8n_ro;
GRANT USAGE ON SCHEMA public TO agente_n8n_ro;
GRANT SELECT ON copropiedades, equipo_kpo, asignacion_copropiedad, titulares, autorizaciones TO agente_n8n_ro;
GRANT SELECT, INSERT ON tickets_arco, auditoria_logs TO agente_n8n_ro;
GRANT USAGE, SELECT ON SEQUENCE auditoria_logs_id_seq TO agente_n8n_ro;

INSERT INTO copropiedades (id, nit, nombre) VALUES
('11111111-1111-1111-1111-111111111111', '900111222-1', 'Conjunto Residencial Los Pinos'),
('22222222-2222-2222-2222-222222222222', '900333444-2', 'Edificio Empresarial Torres del Parque');

INSERT INTO equipo_kpo (id, nombre, correo, whatsapp, rol, tickets_activos) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Carlos Mendoza (Lider)', 'lider.kpo@empresa.co', '573001110000', 'LIDER', 0),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Laura Gomez (Analista 1)', 'laura.g@empresa.co', '573001110001', 'ANALISTA', 2),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Andres Ruiz (Analista 2)', 'andres.r@empresa.co', '573001110002', 'ANALISTA', 0);

INSERT INTO asignacion_copropiedad (equipo_id, copropiedad_id) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222');

INSERT INTO titulares (id, copropiedad_id, tipo_documento, numero_documento, nombre_completo, unidad_inmobiliaria, calidad, correo, telefono_whatsapp, tiene_cartera_mora, datos_almacenados) VALUES
('99999999-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'CC', '10203040', 'Maria Fernanda Rojas', 'Torre 1 Apto 302', 'PROPIETARIO', 'mafe.rojas@email.com', '573105551111', FALSE, '{"telefono": "573105551111", "placa_vehiculo": "ABC-123", "biometria_porteria": true, "estado_cartera": "AL_DIA"}'::jsonb),
('99999999-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'CC', '80901020', 'Jorge Enrique Castro', 'Torre 2 Apto 101', 'PROPIETARIO', 'jorge.castro@email.com', '573105552222', TRUE, '{"telefono": "573105552222", "placa_vehiculo": "XYZ-987", "biometria_porteria": true, "estado_cartera": "MORA_3_MESES", "saldo_pendiente": 850000}'::jsonb),
('99999999-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'CC', '52444555', 'Diana Patricia Leon', 'Oficina 805', 'VISITANTE', 'diana.leon@email.com', '573105553333', FALSE, '{"telefono": "573105553333", "registro_ingreso_porteria": "2026-10-15 09:30"}'::jsonb);

INSERT INTO autorizaciones (titular_id, existe_autorizacion, fecha_obtencion, medio_obtencion, evidencia_url, finalidades, estado) VALUES
('99999999-1111-1111-1111-111111111111', TRUE, '2025-03-10 14:20:00-05', 'APP_RESIDENTES', 'https://storage.local/evidencias/auth_10203040.pdf', ARRAY['CONTROL_ACCESO_BIOMETRICO', 'GESTION_ADMINISTRATIVA', 'COMUNICACIONES'], 'VIGENTE'),
('99999999-2222-2222-2222-222222222222', TRUE, '2024-08-01 10:00:00-05', 'FORMULARIO_FISICO', 'https://storage.local/evidencias/auth_80901020.pdf', ARRAY['GESTION_CARTERA_LEY675', 'CONTROL_ACCESO'], 'VIGENTE'),
('99999999-3333-3333-3333-333333333333', FALSE, NULL, 'PORTERIA_VERBAL', NULL, ARRAY['CONTROL_VISITANTES'], 'VIGENTE');