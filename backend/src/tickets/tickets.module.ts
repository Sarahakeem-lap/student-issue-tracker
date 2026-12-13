import { Module } from '@nestjs/common';
import { TicketsService } from './tickets.service.js';
import { TicketsController } from './tickets.controller.js';
import { ClassifierService } from './classifier.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { EmailModule } from '../email/email.module.js';


@Module({
  controllers: [TicketsController],
  providers: [TicketsService, ClassifierService],
  imports: [AuthModule, EmailModule],
})
export class TicketsModule {}
