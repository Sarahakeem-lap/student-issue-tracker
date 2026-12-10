import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { StaffManagementController } from './staff-management.controller.js';
import { StaffManagementService } from './staff-management.service.js';

@Module({
  imports: [AuthModule],
  controllers: [StaffManagementController],
  providers: [StaffManagementService],
})
export class StaffManagementModule {}
