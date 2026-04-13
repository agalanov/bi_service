-- Инициализация PostgreSQL для BI Service BMS

-- Расширения
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Типы перечислений
CREATE TYPE user_role AS ENUM ('super_admin', 'technical_director', 'chief_engineer', 'engineer', 'partner', 'gi', 'energy_manager', 'operator', 'analyst');
CREATE TYPE alarm_class AS ENUM ('critical', 'warning', 'predictive', 'info', 'maintenance');
CREATE TYPE alarm_status AS ENUM ('active', 'acknowledged', 'resolved', 'false_positive', 'escalated');
CREATE TYPE ticket_type AS ENUM ('emergency', 'planned', 'maintenance', 'ppr');
CREATE TYPE ticket_priority AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'pending', 'resolved', 'closed', 'cancelled');
CREATE TYPE building_status AS ENUM ('normal', 'warning', 'critical', 'maintenance', 'offline');
CREATE TYPE system_type AS ENUM ('itp', 'gvs', 'hvs', 'apt', 'dg', 'vru', 'lighting', 'irrigation', 'k1_k2', 'elevator', 'ventilation', 'gate', 'access_control');
CREATE TYPE signal_type AS ENUM ('ai', 'ao', 'di', 'do', 'lpwan_ai', 'lpwan_di');

-- Пользователи
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    telegram_id VARCHAR(100),
    role user_role NOT NULL DEFAULT 'operator',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- Refresh tokens
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Города
CREATE TABLE cities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,  -- AST, ALM и т.д.
    timezone VARCHAR(50) DEFAULT 'Asia/Almaty',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Жилые комплексы
CREATE TABLE complexes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id UUID REFERENCES cities(id),
    name VARCHAR(200) NOT NULL,
    address VARCHAR(500),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Дома (здания)
CREATE TABLE buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complex_id UUID REFERENCES complexes(id),
    city_id UUID REFERENCES cities(id),
    name VARCHAR(200) NOT NULL,
    address VARCHAR(500),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    total_area DECIMAL(10, 2),  -- м²
    floors INTEGER,
    apartments INTEGER,
    residents_count INTEGER,
    status building_status DEFAULT 'normal',
    commissioning_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Инженерные системы
CREATE TABLE engineering_systems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID REFERENCES buildings(id) ON DELETE CASCADE,
    system_type system_type NOT NULL,
    name VARCHAR(200) NOT NULL,  -- ИТП-1, ГВС-2 и т.д.
    description TEXT,
    status building_status DEFAULT 'normal',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(building_id, name)
);

-- Оборудование
CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    system_id UUID REFERENCES engineering_systems(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,  -- Насос-1, Клапан-2 и т.д.
    equipment_type VARCHAR(100),  -- pump, valve, meter, controller
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    serial_number VARCHAR(100),
    installation_date DATE,
    rated_hours DECIMAL(10, 2),  -- номинальная наработка
    actual_hours DECIMAL(10, 2) DEFAULT 0,  -- фактическая наработка
    status building_status DEFAULT 'normal',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Датчики / Сигналы
CREATE TABLE sensors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    system_id UUID REFERENCES engineering_systems(id) ON DELETE CASCADE,
    building_id UUID REFERENCES buildings(id) ON DELETE CASCADE,
    tag VARCHAR(255) UNIQUE NOT NULL,  -- AST.Panorama.ITP1.Otop.Obr.T.AI
    name VARCHAR(200) NOT NULL,
    signal_type signal_type NOT NULL,
    unit VARCHAR(20),  -- °C, bar, m³/h и т.д.
    min_value DECIMAL(10, 3),
    max_value DECIMAL(10, 3),
    warning_threshold DECIMAL(10, 3),
    critical_threshold DECIMAL(10, 3),
    debounce_ms INTEGER DEFAULT 500,  -- дебаунс для DI
    smoothing_window_sec INTEGER DEFAULT 30,  -- окно сглаживания для AI
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для поиска тегов
CREATE INDEX idx_sensors_tag ON sensors(tag);
CREATE INDEX idx_sensors_building ON sensors(building_id);
CREATE INDEX idx_sensors_system ON sensors(system_id);

-- Текущие значения датчиков (последнее состояние)
CREATE TABLE sensor_current_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sensor_id UUID REFERENCES sensors(id) ON DELETE CASCADE,
    value DECIMAL(15, 6),
    boolean_value BOOLEAN,
    string_value VARCHAR(500),
    quality VARCHAR(20) DEFAULT 'good',  -- good, bad, uncertain
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(sensor_id)
);

-- Тревоги (алармы)
CREATE TABLE alarms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID REFERENCES buildings(id),
    system_id UUID REFERENCES engineering_systems(id),
    equipment_id UUID REFERENCES equipment(id),
    sensor_id UUID REFERENCES sensors(id),
    alarm_class alarm_class NOT NULL,
    status alarm_status DEFAULT 'active',
    title VARCHAR(500) NOT NULL,
    description TEXT,
    parameter_name VARCHAR(200),
    threshold_value DECIMAL(15, 6),
    actual_value DECIMAL(15, 6),
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    acknowledged_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    escalation_level INTEGER DEFAULT 0,
    last_escalation_at TIMESTAMP WITH TIME ZONE,
    ticket_id UUID,  -- ссылка на заявку (создаётся позже)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_alarms_building ON alarms(building_id);
CREATE INDEX idx_alarms_system ON alarms(system_id);
CREATE INDEX idx_alarms_status ON alarms(status);
CREATE INDEX idx_alarms_class ON alarms(alarm_class);
CREATE INDEX idx_alarms_triggered ON alarms(triggered_at);

-- Заявки CRM
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number VARCHAR(50) UNIQUE NOT NULL,  -- BI-2026-00001
    ticket_type ticket_type NOT NULL,
    priority ticket_priority NOT NULL,
    status ticket_status DEFAULT 'open',
    building_id UUID REFERENCES buildings(id),
    system_id UUID REFERENCES engineering_systems(id),
    equipment_id UUID REFERENCES equipment(id),
    alarm_id UUID REFERENCES alarms(id),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    created_by UUID REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    assigned_role user_role,
    due_date TIMESTAMP WITH TIME ZONE,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    closed_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tickets_building ON tickets(building_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_assigned ON tickets(assigned_to);

-- История обслуживания оборудования
CREATE TABLE maintenance_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    ticket_id UUID REFERENCES tickets(id),
    action_type VARCHAR(100),  -- repair, replacement, ppr, inspection
    description TEXT,
    performed_by UUID REFERENCES users(id),
    duration_minutes INTEGER,
    downtime_minutes INTEGER DEFAULT 0,
    parts_used JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Переключения рабочий/резервный
CREATE TABLE equipment_switches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    switch_type VARCHAR(50),  -- manual, automatic, schedule
    from_state VARCHAR(100),
    to_state VARCHAR(100),
    performed_by UUID REFERENCES users(id),
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Уведомления
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    alarm_id UUID REFERENCES alarms(id),
    ticket_id UUID REFERENCES tickets(id),
    channel VARCHAR(50),  -- push, telegram, email, sms
    status VARCHAR(20) DEFAULT 'pending',  -- pending, sent, failed
    message TEXT,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Аудит действий
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,  -- login, command, config_change, alarm_ack
    entity_type VARCHAR(50),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_action ON audit_log(action);
CREATE INDEX idx_audit_created ON audit_log(created_at);

-- Журнал связи с объектами
CREATE TABLE connectivity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID REFERENCES buildings(id),
    status VARCHAR(20),  -- connected, disconnected, degraded
    last_seen TIMESTAMP WITH TIME ZONE,
    downtime_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Шаблоны отчётов
CREATE TABLE report_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50),  -- daily, weekly, monthly, on_demand
    schedule VARCHAR(50),  -- cron выражение
    recipients JSONB,
    template_data JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Сгенерированные отчёты
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID REFERENCES report_templates(id),
    type VARCHAR(50) NOT NULL,
    period_start TIMESTAMP WITH TIME ZONE,
    period_end TIMESTAMP WITH TIME ZONE,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    generated_by UUID REFERENCES users(id),
    file_path VARCHAR(500),
    data JSONB,
    status VARCHAR(20) DEFAULT 'pending'  -- pending, generated, failed, sent
);

-- Настройки порогов для систем
CREATE TABLE system_thresholds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    system_type system_type NOT NULL,
    parameter VARCHAR(100) NOT NULL,
    warning_min DECIMAL(10, 3),
    warning_max DECIMAL(10, 3),
    critical_min DECIMAL(10, 3),
    critical_max DECIMAL(10, 3),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(system_type, parameter)
);

-- SLA конфигурация
CREATE TABLE sla_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alarm_class alarm_class NOT NULL,
    system_type system_type,
    response_minutes INTEGER NOT NULL,
    escalation_minutes INTEGER,
    escalation_role user_role,
    notification_channels JSONB,  -- ['push', 'telegram', 'sms']
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Вставка начальных данных SLA
INSERT INTO sla_config (alarm_class, system_type, response_minutes, escalation_minutes, escalation_role, notification_channels) VALUES
('critical', 'apt', 5, 10, 'technical_director', '["push", "telegram", "sms"]'),
('critical', 'itp', 15, 30, 'chief_engineer', '["push", "telegram"]'),
('critical', 'gvs', 15, 30, 'chief_engineer', '["push", "telegram"]'),
('critical', 'hvs', 15, 30, 'chief_engineer', '["push", "telegram"]'),
('critical', 'dg', 15, 30, 'energy_manager', '["push", "sms"]'),
('critical', 'k1_k2', 30, 60, 'chief_engineer', '["push", "telegram"]'),
('warning', NULL, 60, 120, 'engineer', '["push"]'),
('predictive', NULL, 480, NULL, 'technical_director', '["push", "email"]'),
('info', NULL, NULL, NULL, NULL, '[]'),
('maintenance', NULL, 1440, NULL, 'operator', '["email"]');

-- Вставка начальных порогов для систем
INSERT INTO system_thresholds (system_type, parameter, warning_min, warning_max, critical_min, critical_max, description) VALUES
('itp', 'pressure_return', 1.5, 4.0, 1.0, 5.0, 'Давление обратки ИТП, бар'),
('itp', 'temp_supply', 60, 95, 50, 110, 'Температура подачи ИТП, °C'),
('gvs', 'temp_gvs', 55, 75, 45, 85, 'Температура ГВС, °C'),
('hvs', 'pressure_suction', 1.0, 6.0, 0.5, 7.0, 'Давление всаса ХВС, бар'),
('apt', 'pressure_suction', 2.0, 5.0, 1.5, 6.0, 'Давление всаса АПТ, бар');

-- Начальный супер-администратор (пароль: admin123, хеш нужно сгенерировать в приложении)
INSERT INTO users (email, password_hash, first_name, last_name, phone, role) VALUES
('admin@biservice.kz', '$2b$10$placeholder_hash_replace_on_first_login', 'Admin', 'BI Service', '+7 717 000 0000', 'super_admin');

-- Начальный город Астана
INSERT INTO cities (name, code, timezone) VALUES ('Астана', 'AST', 'Asia/Almaty');
