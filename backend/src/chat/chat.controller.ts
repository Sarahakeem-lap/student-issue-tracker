import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ChatService } from './chat.service.js';
import { SendMessageDto } from './dto/send-message.dto.js';

@Controller('chat')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STUDENT')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post('start')
  start() {
    return this.chat.start();
  }

  @Post('message')
  message(@Body() dto: SendMessageDto) {
    return this.chat.send(dto);
  }
}