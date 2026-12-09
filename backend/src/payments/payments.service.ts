import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role, TransactionStatus, VerificationResult } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

const MESSAGES: Record<VerificationResult, string> = {
  VERIFIED: 'Payment verified',
  NOT_FOUND: 'Transaction ID not found',
  ALREADY_USED: 'This transaction ID has already been used',
};

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async verify(receiptId: number, staffId: number) {
    const receipt = await this.prisma.paymentReceipt.findUnique({
      where: { id: receiptId },
      include: { attachment: { select: { ticketId: true } } },
    });
    if (!receipt) throw new NotFoundException('Receipt not found');

    const staff = await this.prisma.user.findUnique({ where: { id: staffId } });
    if (!staff || (staff.role !== Role.STAFF && staff.role !== Role.ADMIN)) {
      throw new BadRequestException('Only staff can verify a payment');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const txn = await tx.financialTransaction.findUnique({
        where: { transactionId: receipt.transactionId },
      });

      let outcome: VerificationResult;
      if (!txn) {
        outcome = VerificationResult.NOT_FOUND;
      } else if (txn.status === TransactionStatus.USED) {
        // نفس الإيصال اتفحص قبل كده؟ يبقى لسه VERIFIED، مش reuse
        outcome =
          txn.usedByReceiptId === receipt.id
            ? VerificationResult.VERIFIED
            : VerificationResult.ALREADY_USED;
      } else {
        // updateMany بشرط UNUSED: لو حد سبقنا، count هيبقى 0
        const { count } = await tx.financialTransaction.updateMany({
          where: { id: txn.id, status: TransactionStatus.UNUSED },
          data: {
            status: TransactionStatus.USED,
            usedAt: new Date(),
            usedByReceiptId: receipt.id,
          },
        });
        outcome =
          count === 1
            ? VerificationResult.VERIFIED
            : VerificationResult.ALREADY_USED;
      }

      await tx.paymentVerification.create({
        data: { verificationResult: outcome, receiptId: receipt.id, staffId },
      });
      return outcome;
    });

    return {
      result,
      message: MESSAGES[result],
      ticketId: receipt.attachment.ticketId,
      // لو مش VERIFIED الموظف يقدر يرفض التذكرة (PATCH /tickets/:id/status)
      canReject: result !== VerificationResult.VERIFIED,
    };
  }
}