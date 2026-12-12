import { Controller, Get, Param, ParseIntPipe, Patch, Req, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: string };
}

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STAFF', 'ADMIN')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.service.list(req.user.userId);
  }

  @Get('unread-count')
  unreadCount(@Req() req: AuthenticatedRequest) {
    return this.service.unreadCount(req.user.userId);
  }

  // read-all لازم قبل :id/read
  @Patch('read-all')
  markAllRead(@Req() req: AuthenticatedRequest) {
    return this.service.markAllRead(req.user.userId);
  }

  @Patch(':id/read')
  markRead(@Req() req: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.service.markRead(req.user.userId, id);
  }
}