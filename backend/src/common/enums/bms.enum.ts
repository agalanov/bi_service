// Enums для всей системы

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  TECHNICAL_DIRECTOR = 'technical_director',
  CHIEF_ENGINEER = 'chief_engineer',
  ENGINEER = 'engineer',
  PARTNER = 'partner',
  GI = 'gi',
  ENERGY_MANAGER = 'energy_manager',
  OPERATOR = 'operator',
  ANALYST = 'analyst',
}

export enum AlarmClass {
  CRITICAL = 'critical',       // Авария — Красный
  WARNING = 'warning',         // Внимание — Жёлтый
  PREDICTIVE = 'predictive',   // Предиктивное — Оранжевый
  INFO = 'info',               // Инфо — Синий
  MAINTENANCE = 'maintenance', // Обслуживание — Серый
}

export enum AlarmStatus {
  ACTIVE = 'active',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved',
  FALSE_POSITIVE = 'false_positive',
  ESCALATED = 'escalated',
}

export enum TicketType {
  EMERGENCY = 'emergency',
  PLANNED = 'planned',
  MAINTENANCE = 'maintenance',
  PPR = 'ppr',
}

export enum TicketPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  PENDING = 'pending',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

export enum BuildingStatus {
  NORMAL = 'normal',
  WARNING = 'warning',
  CRITICAL = 'critical',
  MAINTENANCE = 'maintenance',
  OFFLINE = 'offline',
}

export enum SystemType {
  ITP = 'itp',
  GVS = 'gvs',
  HVS = 'hvs',
  APT = 'apt',
  DG = 'dg',
  VRU = 'vru',
  LIGHTING = 'lighting',
  IRRIGATION = 'irrigation',
  K1_K2 = 'k1_k2',
  ELEVATOR = 'elevator',
  VENTILATION = 'ventilation',
  GATE = 'gate',
  ACCESS_CONTROL = 'access_control',
}

export enum SignalType {
  AI = 'ai',           // Analog Input
  AO = 'ao',           // Analog Output
  DI = 'di',           // Digital Input
  DO = 'do',           // Digital Output
  LPWAN_AI = 'lpwan_ai', // LPWAN Analog Input
  LPWAN_DI = 'lpwan_di', // LPWAN Digital Input
}

export enum NotificationChannel {
  PUSH = 'push',
  TELEGRAM = 'telegram',
  EMAIL = 'email',
  SMS = 'sms',
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
}

export enum EquipmentType {
  PUMP = 'pump',
  VALVE = 'valve',
  METER = 'meter',
  CONTROLLER = 'controller',
  SENSOR = 'sensor',
  VFD = 'vfd',
  HEAT_EXCHANGER = 'heat_exchanger',
  GENERATOR = 'generator',
  SWITCHGEAR = 'switchgear',
}

export enum DataQuality {
  GOOD = 'good',
  BAD = 'bad',
  UNCERTAIN = 'uncertain',
}
