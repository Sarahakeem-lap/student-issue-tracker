import {
  Controller,
  UseGuards,
  Body,
  Post,
  Get,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { StaffManagementService } from './staff-management.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

import { CreateStaffDto } from './dto/create-staff.dto.js';
import { UpdateStaffDto } from './dto/update-staff.dto.js';

@Controller('staff-management')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class StaffManagementController {
  constructor(
    private readonly staffManagementService: StaffManagementService,
  ) {}

  // Get all staff members
  @Get()
  findAll() {
    return this.staffManagementService.findAll();
  }

  // Create a new staff member
  @Post()
  create(@Body() dto: CreateStaffDto) {
    return this.staffManagementService.create(dto);
  }

  // Update staff information and permissions
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStaffDto) {
    return this.staffManagementService.update(id, dto);
  }
}
