import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3000);
  const nodeEnv = configService.get('NODE_ENV', 'development');

  // Глобальные pipe'ы
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Глобальный фильтр исключений
  app.useGlobalFilters(new AllExceptionsFilter());

  // Глобальные интерцепторы
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new TimeoutInterceptor());

  // CORS
  app.enableCors({
    origin:
      nodeEnv === 'production'
        ? ['https://bi-service.kz']
        : ['http://localhost:3001'],
    credentials: true,
  });

  // API prefix
  app.setGlobalPrefix('api');

  // Swagger документация
  if (nodeEnv !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('BI Service BMS API')
      .setDescription('API для системы управления инженерными системами жилых домов — Digital Twin')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Аутентификация и авторизация')
      .addTag('users', 'Управление пользователями')
      .addTag('buildings', 'Управление домами')
      .addTag('systems', 'Инженерные системы')
      .addTag('equipment', 'Оборудование')
      .addTag('sensors', 'Датчики и сигналы')
      .addTag('telemetry', 'Телеметрия')
      .addTag('alarms', 'Управление тревогами')
      .addTag('tickets', 'Заявки CRM')
      .addTag('analytics', 'Аналитика и KPI')
      .addTag('reports', 'Отчёты')
      .addTag('notifications', 'Уведомления')
      .addTag('digital-twin', 'Модель цифрового двойника')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
  }

  await app.listen(port);
  console.log(`🚀 BI Service Backend running on http://localhost:${port}`);
  console.log(`📊 Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();
