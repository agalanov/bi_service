export const configuration = () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,

  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
    username: process.env.DATABASE_USERNAME || 'bi_admin',
    password: process.env.DATABASE_PASSWORD || 'bi_secure_password_2026',
    name: process.env.DATABASE_NAME || 'bi_service',
    sync: process.env.DATABASE_SYNC === 'true',
    logging: process.env.DATABASE_LOGGING === 'true',
  },

  influxdb: {
    url: process.env.INFLUXDB_URL || 'http://localhost:8086',
    token: process.env.INFLUXDB_TOKEN || 'bi-influxdb-admin-token',
    org: process.env.INFLUXDB_ORG || 'bi_service',
    bucket: process.env.INFLUXDB_BUCKET || 'telemetry',
    bucketAggregates: process.env.INFLUXDB_BUCKET_AGGREGATES || 'aggregates',
    bucketEvents: process.env.INFLUXDB_BUCKET_EVENTS || 'events',
    bucketRaw: process.env.INFLUXDB_BUCKET_RAW || 'raw_telemetry',
  },

  mqtt: {
    host: process.env.MQTT_HOST || 'localhost',
    port: parseInt(process.env.MQTT_PORT, 10) || 1883,
    username: process.env.MQTT_USERNAME || 'bi_mqtt',
    password: process.env.MQTT_PASSWORD || 'mqtt_password',
    clientId: process.env.MQTT_CLIENT_ID || 'bi-backend',
    qos: parseInt(process.env.MQTT_QOS, 10) || 1,
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || 'bi_redis_password_2026',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'bi-jwt-secret-key-2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'bi-jwt-refresh-secret-2026',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL, 10) || 60,
    limit: parseInt(process.env.THROTTLE_LIMIT, 10) || 100,
  },

  mail: {
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.MAIL_PORT, 10) || 587,
    user: process.env.MAIL_USER,
    password: process.env.MAIL_PASSWORD,
    from: process.env.MAIL_FROM || 'bi-service@biservice.kz',
  },

  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    webhookUrl: process.env.TELEGRAM_BOT_WEBHOOK_URL,
  },

  sms: {
    apiUrl: process.env.SMS_API_URL,
    apiKey: process.env.SMS_API_KEY,
  },

  ai: {
    enabled: process.env.AI_MODULE_ENABLED === 'true',
    minDataDays: parseInt(process.env.AI_MIN_DATA_DAYS, 10) || 30,
    retrainInterval: process.env.AI_RETRAIN_INTERVAL || '720h',
  },
});
