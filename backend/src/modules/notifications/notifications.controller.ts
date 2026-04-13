import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { NotificationsService, SendNotificationDto } from './notifications.service';
import { NotificationChannel } from '../../common/enums/bms.enum';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @ApiOperation({ summary: 'Отправить уведомление' })
  send(@Body() dto: SendNotificationDto) {
    return this.notificationsService.send(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Мои уведомления' })
  getMy(@Request() req: any, @Query('limit') limit: number = 50) {
    return this.notificationsService.getNotifications(req.user.id, limit);
  }
}
