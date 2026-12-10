import { Body, Controller, Get, Param, ParseIntPipe,Patch, Post, Query } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { TicketsService } from './tickets.service.js';
import { FilterTicketsDto } from './dto/filter-tickets.dto.js';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto.js';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Post()
  create(@Body() dto: CreateTicketDto) {
    return this.tickets.create(dto);
  }

  @Get('track/:code')
  track(@Param('code') code: string) {
    return this.tickets.track(code);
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
}