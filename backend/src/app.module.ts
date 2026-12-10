import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { AuthModule } from './auth/auth.module.js';
import { KnowledgeBaseModule } from './knowledge-base/knowledge-base.module.js';
import { StaffManagementModule } from './staff-management/staff-management.module.js';
import { ReportsModule } from './reports/reports.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    TicketsModule,
    PaymentsModule,
    AuthModule,
    KnowledgeBaseModule,
    StaffManagementModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}