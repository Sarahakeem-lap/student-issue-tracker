import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('performance')
  getPerformanceReport(@Query('month') month: string) {
    return this.reports.getPerformanceReport(month);
  }
}
