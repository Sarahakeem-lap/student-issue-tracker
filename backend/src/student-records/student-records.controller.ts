import { Controller, Get, Param, ParseIntPipe, Query, Req, UseGuards } from '@nestjs/common';
import { StudentRecordsService } from './student-records.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Role } from '@prisma/client';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: Role };
}

@Controller('student-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STAFF', 'ADMIN')
export class StudentRecordsController {
  constructor(private readonly service: StudentRecordsService) {}

  @Get()
  search(
    @Req() req: AuthenticatedRequest,
    @Query('search') search?: string,
    @Query('page') page?: string,
  ) {
    const user = { id: req.user.userId, role: req.user.role };
    return this.service.search(user, search, Math.max(Number(page) || 1, 1));
  }

  @Get(':id')
  findOne(@Req() req: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    const user = { id: req.user.userId, role: req.user.role };
    return this.service.findOne(user, id);
  }
}