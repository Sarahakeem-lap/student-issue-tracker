import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { PaymentsService } from './payments.service.js';

function setup(txn: any, updateCount = 1) {
  const prisma: any = {
    paymentReceipt: {
      findUnique: vi.fn().mockResolvedValue({
        id: 10,
        transactionId: 'TXN-123',
        attachment: { ticketId: 5 },
      }),
    },
    user: { findUnique: vi.fn().mockResolvedValue({ id: 2, role: 'STAFF' }) },
    financialTransaction: {
      findUnique: vi.fn().mockResolvedValue(txn),
      updateMany: vi.fn().mockResolvedValue({ count: updateCount }),
    },
    paymentVerification: { create: vi.fn().mockResolvedValue({}) },
  };
  // الـ $transaction المزيف بينفذ الـ callback على نفس الـ mock
  prisma.$transaction = vi.fn((cb: any) => cb(prisma));
  return { prisma, service: new PaymentsService(prisma) };
}

describe('PaymentsService.verify', () => {
  it('verifies a valid unused transaction and marks it USED', async () => {
    const { prisma, service } = setup({ id: 1, status: 'UNUSED', usedByReceiptId: null });

    const res = await service.verify(10, 2);

    expect(res.result).toBe('VERIFIED');
    expect(res.canReject).toBe(false);
    const call = prisma.financialTransaction.updateMany.mock.calls[0][0];
    expect(call.where).toEqual({ id: 1, status: 'UNUSED' });
    expect(call.data).toMatchObject({ status: 'USED', usedByReceiptId: 10 });
    expect(prisma.paymentVerification.create.mock.calls[0][0].data).toMatchObject({
      verificationResult: 'VERIFIED',
      receiptId: 10,
      staffId: 2,
    });
  });

  it('alerts "Transaction ID not found" for a forged transaction', async () => {
    const { prisma, service } = setup(null);

    const res = await service.verify(10, 2);

    expect(res.result).toBe('NOT_FOUND');
    expect(res.message).toBe('Transaction ID not found');
    expect(res.canReject).toBe(true);
    expect(prisma.financialTransaction.updateMany).not.toHaveBeenCalled();
  });

  it('alerts when the transaction was already used by another receipt', async () => {
    const { prisma, service } = setup({ id: 1, status: 'USED', usedByReceiptId: 99 });

    const res = await service.verify(10, 2);

    expect(res.result).toBe('ALREADY_USED');
    expect(res.message).toBe('This transaction ID has already been used');
    expect(res.canReject).toBe(true);
    expect(prisma.financialTransaction.updateMany).not.toHaveBeenCalled();
  });

  it('does not flag the same receipt as reused when verified twice', async () => {
    const { service } = setup({ id: 1, status: 'USED', usedByReceiptId: 10 });

    const res = await service.verify(10, 2);

    expect(res.result).toBe('VERIFIED');
  });

  it('returns ALREADY_USED when another staff member wins the race', async () => {
    const { service } = setup({ id: 1, status: 'UNUSED', usedByReceiptId: null }, 0);

    const res = await service.verify(10, 2);

    expect(res.result).toBe('ALREADY_USED');
  });

  it('returns 404 for an unknown receipt', async () => {
    const { prisma, service } = setup(null);
    prisma.paymentReceipt.findUnique.mockResolvedValue(null);

    await expect(service.verify(99, 2)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects a non-staff user', async () => {
    const { prisma, service } = setup(null);
    prisma.user.findUnique.mockResolvedValue({ id: 3, role: 'STUDENT' });

    await expect(service.verify(10, 3)).rejects.toBeInstanceOf(BadRequestException);
  });
});