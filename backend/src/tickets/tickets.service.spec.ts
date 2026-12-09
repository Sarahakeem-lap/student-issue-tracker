import { NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { TicketsService } from './tickets.service.js';

const dto = {
  nationalId: '29801011812345',
  title: 'Receipt rejected',
  description: 'My payment receipt was rejected by the system',
};

function makePrisma() {
  return {
    studentProfile: { findUnique: vi.fn() },
    ticketCategory: { findUnique: vi.fn() },
    ticket: { create: vi.fn(), findUnique: vi.fn() },
  };
}

function makeService(prisma = makePrisma()) {
  const classifier = { classify: vi.fn().mockResolvedValue('General') };
  return { prisma, classifier, service: new TicketsService(prisma as any, classifier as any) };
}

describe('TicketsService.create', () => {
  it('rejects an unknown student', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue(null);

    await expect(service.create(dto)).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.ticket.create).not.toHaveBeenCalled();
  });

  it('creates a ticket with the General category by default and a first history row', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue({ userId: 7 });
    prisma.ticketCategory.findUnique.mockResolvedValue({ id: 3, name: 'General' });
    prisma.ticket.create.mockResolvedValue({ trackingCode: 'TKT-123456', status: 'OPEN' });

    await service.create(dto);

    expect(prisma.ticketCategory.findUnique).toHaveBeenCalledWith({ where: { name: 'General' } });
    const data = prisma.ticket.create.mock.calls[0][0].data;
    expect(data.studentId).toBe(7);
    expect(data.trackingCode).toMatch(/^TKT-\d{6}$/);
    expect(data.history.create.newStatus).toBe('OPEN');
  });

  it('retries with a new code when the generated code already exists', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue({ userId: 7 });
    prisma.ticketCategory.findUnique.mockResolvedValue({ id: 3, name: 'General' });
    prisma.ticket.create
      .mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('duplicate', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      )
      .mockResolvedValueOnce({ trackingCode: 'TKT-654321', status: 'OPEN' });

    const result = await service.create(dto);

    expect(prisma.ticket.create).toHaveBeenCalledTimes(2);
    expect(result.trackingCode).toBe('TKT-654321');
  });
});

describe('TicketsService.track', () => {
  it('returns 404 with the Arabic message for an unknown code', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(null);

    await expect(service.track('TKT-000000')).rejects.toThrow('الكود غير صحيح');
  });

  it('normalizes the code before searching', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue({ trackingCode: 'TKT-123456' });

    await service.track('  tkt-123456 ');

    expect(prisma.ticket.findUnique.mock.calls[0][0].where).toEqual({
      trackingCode: 'TKT-123456',
    });
  });
});