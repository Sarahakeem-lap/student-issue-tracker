import { Module } from '@nestjs/common';
import { EmailNotificationsService } from './email-notifications.service.js';
import { MailService } from './mail.service.js';

@Module({
  providers: [MailService, EmailNotificationsService],
  exports: [EmailNotificationsService],
})
export class EmailModule {}