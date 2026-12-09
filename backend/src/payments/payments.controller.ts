import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';
import { PaymentsService } from './payments.service.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('receipts/:id/verify')
  verify(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.payments.verify(id, dto.staffId);
  }
}