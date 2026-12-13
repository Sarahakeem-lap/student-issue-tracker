import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { TicketsService } from './tickets.service.js';

const dto = {
  nationalId: '29801011812345',
  title: 'Receipt rejected',
  description: 'My payment receipt was rejected by the system',
};

// ===== جديد: ضفنا ticketComment و emailNotification و $transaction
function makePrisma() {
  const prisma: any = {
    studentProfile: { findUnique: vi.fn() },
    ticketCategory: { findUnique: vi.fn() },
    ticket: { create: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
    user: { findUnique: vi.fn() },
    ticketComment: { create: vi.fn() },
    emailNotification: { create: vi.fn() },
  };
  prisma.$transaction = vi.fn((ops: Promise<unknown>[]) => Promise.all(ops));
  return prisma;
}

function makeService(prisma = makePrisma()) {
  const classifier = { classify: vi.fn().mockResolvedValue('General Inquiry') };
  const emailNotifications = { send: vi.fn() };
  prisma.$transaction.mockResolvedValue([{}, {}, { id: 55 }]);
  return { prisma, classifier,emailNotifications, service: new TicketsService(prisma as any, classifier as any, emailNotifications as any) };
}

describe('TicketsService.create', () => {
  it('rejects an unknown student', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue(null);

    await expect(service.create(dto, 7)).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.ticket.create).not.toHaveBeenCalled();
  });

  it('rejects if nationalId does not match the logged-in student', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue({
      userId: 7,
      nationalId: '99999999999999',
    });

    await expect(service.create(dto, 7)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.ticket.create).not.toHaveBeenCalled();
  });

  it('creates a ticket with the General Inquiry category by default and a first history row', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue({ userId: 7, nationalId: dto.nationalId });
    prisma.ticketCategory.findUnique.mockResolvedValue({ id: 3, name: 'General Inquiry' });
    prisma.ticket.create.mockResolvedValue({ trackingCode: 'TKT-123456', status: 'OPEN' });

    await service.create(dto, 7);

    expect(prisma.ticketCategory.findUnique).toHaveBeenCalledWith({ where: { name: 'General Inquiry' } });
    const data = prisma.ticket.create.mock.calls[0][0].data;
    expect(data.studentId).toBe(7);
    expect(data.trackingCode).toMatch(/^TKT-\d{6}$/);
    expect(data.history.create.newStatus).toBe('OPEN');
  });

  // ===== جديد: لو الطالب بعت category، الـ classifier مبيتندهش عليه
  it('skips the classifier when the student sends a category', async () => {
    const { prisma, classifier, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue({ userId: 7, nationalId: dto.nationalId });
    prisma.ticketCategory.findUnique.mockResolvedValue({ id: 1, name: 'Financial' });
    prisma.ticket.create.mockResolvedValue({ trackingCode: 'TKT-123456', status: 'OPEN' });

    await service.create({ ...dto, category: 'Financial' }, 7);

    expect(classifier.classify).not.toHaveBeenCalled();
    expect(prisma.ticketCategory.findUnique).toHaveBeenCalledWith({ where: { name: 'Financial' } });
  });

  it('retries with a new code when the generated code already exists', async () => {
    const { prisma, service } = makeService();
    prisma.studentProfile.findUnique.mockResolvedValue({ userId: 7, nationalId: dto.nationalId });
    prisma.ticketCategory.findUnique.mockResolvedValue({ id: 3, name: 'General Inquiry' });
    prisma.ticket.create
      .mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('duplicate', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      )
      .mockResolvedValueOnce({ trackingCode: 'TKT-654321', status: 'OPEN' });

    const result = await service.create(dto, 7);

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

describe('TicketsService.findAll', () => {
  const rows = [
    { id: 1, status: 'OPEN', category: { name: 'Financial' } },
    { id: 2, status: 'IN_PROGRESS', category: { name: 'Academic Registration' } },
  ];

  it('returns all tickets with their status and category', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findMany.mockResolvedValue(rows);

    const result = await service.findAll();

    expect(result.tickets).toHaveLength(2);
    expect(result.tickets[0]).toHaveProperty('status');
    expect(result.tickets[0]).toHaveProperty('category');
    expect(prisma.ticket.findMany.mock.calls[0][0].where).toBeUndefined();
  });

  it('filters by category name', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findMany.mockResolvedValue([rows[0]]);

    const result = await service.findAll('Financial');

    expect(prisma.ticket.findMany.mock.calls[0][0].where).toEqual({
      category: { name: 'Financial' },
    });
    expect(result.tickets).toHaveLength(1);
    expect(result.message).toBeNull();
  });

  it('returns a message when the category has no tickets', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findMany.mockResolvedValue([]);

    const result = await service.findAll('Technical Support');

    expect(result.tickets).toEqual([]);
    expect(result.message).toBe('No tickets found in this category');
  });
});

describe('TicketsService.updateStatus', () => {
  function setup(current: TicketStatus) {
    const ctx = makeService();
    ctx.prisma.ticket.findUnique.mockResolvedValue({ id: 1, status: current });
    ctx.prisma.user.findUnique.mockResolvedValue({ id: 2, role: 'STAFF' });
    ctx.prisma.ticket.update.mockResolvedValue({ id: 1 });
    return ctx;
  }

  it('changes OPEN to IN_PROGRESS and records it in the history', async () => {
    const { prisma, service } = setup(TicketStatus.OPEN);

    await service.updateStatus(1, { staffId: 2, status: TicketStatus.IN_PROGRESS });

    const data = prisma.ticket.update.mock.calls[0][0].data;
    expect(data.status).toBe('IN_PROGRESS');
    expect(data.history.create).toMatchObject({
      oldStatus: 'OPEN',
      newStatus: 'IN_PROGRESS',
      changedById: 2,
    });
  });

  it('resolves a ticket and saves the resolution comment', async () => {
    const { prisma, service, emailNotifications } = setup(TicketStatus.IN_PROGRESS);
    prisma.user.findUnique.mockResolvedValueOnce({ id: 2, role: 'STAFF' }) // 1. للموظف في أول الدالة
    prisma.user.findUnique.mockResolvedValue({ id: 7, email: 'student@test.local' });
    prisma.$transaction.mockResolvedValue([{ id: 1, status: 'RESOLVED' }, { id: 77 }]);

    await service.updateStatus(1, {
      staffId: 2,
      status: TicketStatus.RESOLVED,
      comment: 'Course added to schedule',
    });

    const data = prisma.ticket.update.mock.calls[0][0].data;
    expect(data.status).toBe('RESOLVED');
    expect(data.comments.create).toMatchObject({
      content: 'Course added to schedule',
      commentType: 'RESOLUTION',
      authorId: 2,
    });
    expect(emailNotifications.send).toHaveBeenCalledWith(77);
  });

  it('saves a comment on a non-resolving update as INTERNAL', async () => {
    const { prisma, service } = setup(TicketStatus.OPEN);

    await service.updateStatus(1, {
      staffId: 2,
      status: TicketStatus.IN_PROGRESS,
      comment: 'Checking with finance',
    });

    const data = prisma.ticket.update.mock.calls[0][0].data;
    expect(data.comments.create.commentType).toBe('INTERNAL');
  });

  it('rejects RESOLVED without a comment', async () => {
    const { prisma, service } = setup(TicketStatus.IN_PROGRESS);

    await expect(
      service.updateStatus(1, { staffId: 2, status: TicketStatus.RESOLVED }),
    ).rejects.toThrow('A resolution comment is required');
    expect(prisma.ticket.update).not.toHaveBeenCalled();
  });

  it('treats a whitespace-only comment as missing', async () => {
    const { service } = setup(TicketStatus.IN_PROGRESS);

    await expect(
      service.updateStatus(1, { staffId: 2, status: TicketStatus.RESOLVED, comment: '   ' }),
    ).rejects.toThrow('A resolution comment is required');
  });

  it('blocks a transition the state diagram does not allow', async () => {
    const { prisma, service } = setup(TicketStatus.OPEN);

    await expect(
      service.updateStatus(1, { staffId: 2, status: TicketStatus.RESOLVED, comment: 'x' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.ticket.update).not.toHaveBeenCalled();
  });

  it('returns 404 for an unknown ticket', async () => {
    const { prisma, service } = setup(TicketStatus.OPEN);
    prisma.ticket.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(99, { staffId: 2, status: TicketStatus.IN_PROGRESS }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
  it('returns 404 for an unknown ticket', async () => {
    const { prisma, service } = setup(TicketStatus.OPEN);
    prisma.ticket.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(99, { staffId: 2, status: TicketStatus.IN_PROGRESS }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  // 🔽 ضيفي التلات اختبارات دول هنا قبل قفلة describe 🔽
  it('creates the email record and sends it when a ticket is resolved', async () => {
    const { prisma, service, emailNotifications } = setup(TicketStatus.IN_PROGRESS);
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 9, role: 'STAFF' })
      .mockResolvedValueOnce({ id: 7, email: 'student@test.local' });
    prisma.$transaction.mockResolvedValue([{ id: 1, status: 'RESOLVED' }, { id: 77 }]);

    await service.updateStatus(1, {
      staffId: 9,
      status: TicketStatus.RESOLVED,
      comment: 'Fixed it',
    });

    expect(prisma.emailNotification.create).toHaveBeenCalled();
    expect(emailNotifications.send).toHaveBeenCalledWith(77);
  });

  it('does not send an email for other status changes', async () => {
    const { service, emailNotifications } = setup(TicketStatus.OPEN);

    await service.updateStatus(1, {
      staffId: 9,
      status: TicketStatus.IN_PROGRESS,
    });

    expect(emailNotifications.send).not.toHaveBeenCalled();
  });

  it('does not send when the transaction fails', async () => {
    const { prisma, service, emailNotifications } = setup(TicketStatus.IN_PROGRESS);
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 9, role: 'STAFF' })
      .mockResolvedValueOnce({ id: 7, email: 'student@test.local' });
    prisma.$transaction.mockRejectedValue(new Error('db down'));

    await expect(
      service.updateStatus(1, {
        staffId: 9,
        status: TicketStatus.RESOLVED,
        comment: 'Fixed',
      }),
    ).rejects.toThrow();
    expect(emailNotifications.send).not.toHaveBeenCalled();
  });
});

describe('TicketsService.findOne', () => {
  it('returns the ticket with its details', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue({ id: 1, attachments: [] });

    const res = await service.findOne(1);

    expect(res.id).toBe(1);
    expect(prisma.ticket.findUnique.mock.calls[0][0].where).toEqual({ id: 1 });
  });

  it('returns 404 for an unknown ticket', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});

// ===== جديد: اختبارات Needs Clarification
describe('TicketsService clarification', () => {
  const ticket = { id: 1, trackingCode: 'TKT-0004', student: { id: 7, email: 'student@test.local' } };

  it('flags the ticket, logs a comment and queues a notification for the student', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(ticket);

    await service.requestClarification(1, '  Please attach your ID card  ', 2);

    expect(prisma.ticket.update.mock.calls[0][0]).toMatchObject({
      where: { id: 1 },
      data: { needsClarification: true },
    });
    expect(prisma.ticketComment.create.mock.calls[0][0].data).toMatchObject({
      ticketId: 1,
      authorId: 2,
      commentType: 'INTERNAL',
    });
    expect(prisma.emailNotification.create.mock.calls[0][0].data).toEqual({
      userId: 7,
      emailAddress: 'student@test.local',
      ticketId: 1,
      message: 'Please attach your ID card',
    });
  });

  it('rejects an empty message', async () => {
    const { prisma, service } = makeService();

    await expect(service.requestClarification(1, '   ', 2)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('returns 404 for an unknown ticket', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(null);

    await expect(service.requestClarification(99, 'x', 2)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('marks a ticket as clarified', async () => {
    const { prisma, service } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(ticket);
    prisma.ticket.update.mockResolvedValue({ id: 1, needsClarification: false });

    await service.markClarified(1);

    expect(prisma.ticket.update.mock.calls[0][0].data).toEqual({ needsClarification: false });
  });
  it('sends the email only after the transaction succeeded', async () => {
    const { prisma, service, emailNotifications } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(ticket);

    await service.requestClarification(1, 'Please send a clearer photo', 9);
    expect(emailNotifications.send).toHaveBeenCalledWith(55);
  });

  it('does not send an email when the transaction fails', async () => {
    const { prisma, service, emailNotifications } = makeService();
    prisma.ticket.findUnique.mockResolvedValue(ticket);
    prisma.$transaction.mockRejectedValue(new Error('db down'));

    await expect(service.requestClarification(1, 'text', 9)).rejects.toThrow();
    expect(emailNotifications.send).not.toHaveBeenCalled();
  });
});