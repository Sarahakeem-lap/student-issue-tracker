import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { TicketsService } from './tickets.service.js';
import { FilterTicketsDto } from './dto/filter-tickets.dto.js';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { RequestClarificationDto } from './dto/request-clarification.dto.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: string };
}

@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  create(@Body() dto: CreateTicketDto, @Req() req: AuthenticatedRequest) {
    return this.tickets.create(dto, req.user.userId);
  }

  @Get('track/:code')
  track(@Param('code') code: string) {
    return this.tickets.track(code);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  findMine(@Req() req: AuthenticatedRequest) {
    return this.tickets.findMine(req.user.userId);
  }
  @Get('student-profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  getStudentProfile(@Req() req: AuthenticatedRequest) {
    return this.tickets.getStudentProfile(req.user.userId);
  }
    @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tickets.findOne(id);
  }

  @Get()
  findAll(@Query() query: FilterTicketsDto) {
    return this.tickets.findAll(query.category);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTicketStatusDto,
  ) {
    return this.tickets.updateStatus(id, dto);
  }

  // ===== الجديد (Needs Clarification) =====
  @Post(':id/clarification')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STAFF', 'ADMIN')
  requestClarification(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RequestClarificationDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tickets.requestClarification(id, dto.message, req.user.userId);
  }

  @Patch(':id/clarification/resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STAFF', 'ADMIN')
  markClarified(@Param('id', ParseIntPipe) id: number) {
    return this.tickets.markClarified(id);
  }
}