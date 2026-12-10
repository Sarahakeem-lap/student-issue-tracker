import { Module } from '@nestjs/common';
import { TicketsService } from './tickets.service.js';
import { TicketsController } from './tickets.controller.js';
import { ClassifierService } from './classifier.service.js';

@Module({
  controllers: [TicketsController],
  providers: [TicketsService, ClassifierService],
})
export class TicketsModule {}
