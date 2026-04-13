import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Notification } from './entities/notification.entity';
import { NotificationChannel, NotificationStatus, AlarmClass, UserRole } from '../../common/enums/bms.enum';

export interface SendNotificationDto {
  userId?: string;
  alarmId?: string;
  ticketId?: string;
  channel: NotificationChannel;
  message: string;
  alarmClass?: AlarmClass;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    private readonly configService: ConfigService,
  ) {}

  async send(dto: SendNotificationDto): Promise<Notification> {
    const notification = this.notificationRepo.create({
      userId: dto.userId,
      alarmId: dto.alarmId,
      ticketId: dto.ticketId,
      channel: dto.channel,
      message: dto.message,
      status: NotificationStatus.PENDING,
    });

    try {
      switch (dto.channel) {
        case NotificationChannel.TELEGRAM:
          await this.sendTelegram(notification);
          break;
        case NotificationChannel.EMAIL:
          await this.sendEmail(notification);
          break;
        case NotificationChannel.PUSH:
          await this.sendPush(notification);
          break;
        case NotificationChannel.SMS:
          await this.sendSms(notification);
          break;
      }

      notification.status = NotificationStatus.SENT;
      notification.sentAt = new Date();
    } catch (error) {
      this.logger.error(`Failed to send ${dto.channel} notification`, error);
      notification.status = NotificationStatus.FAILED;
    }

    return this.notificationRepo.save(notification);
  }

  async sendToRoles(
    roles: UserRole[],
    message: string,
    alarmId?: string,
    ticketId?: string,
  ): Promise<void> {
    // Для демо — отправляем одному пользователю каждой роли
    for (const role of roles) {
      await this.send({
        channel: NotificationChannel.TELEGRAM,
        message: `[${role}] ${message}`,
        alarmId,
        ticketId,
      });
    }
  }

  async getNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    return this.notificationRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  private async sendTelegram(notification: Notification): Promise<void> {
    const botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
    if (!botToken) {
      this.logger.warn('Telegram bot token not configured');
      return;
    }

    // TODO: Реальная отправка через Telegram Bot API
    this.logger.log(`Telegram notification: ${notification.message}`);
  }

  private async sendEmail(notification: Notification): Promise<void> {
    // TODO: Реальная отправка через nodemailer
    this.logger.log(`Email notification: ${notification.message}`);
  }

  private async sendPush(notification: Notification): Promise<void> {
    // TODO: Реальная отправка через Firebase Cloud Messaging
    this.logger.log(`Push notification: ${notification.message}`);
  }

  private async sendSms(notification: Notification): Promise<void> {
    // TODO: Реальная отправка через SMS API
    this.logger.log(`SMS notification: ${notification.message}`);
  }
}
