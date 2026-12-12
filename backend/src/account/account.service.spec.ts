import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AccountService } from './account.service.js';

function setup() {
  const prisma = { user: { findUnique: vi.fn(), update: vi.fn() } };
  return { prisma, service: new AccountService(prisma as any) };
}

describe('AccountService.me', () => {
  it('returns 404 for an unknown account', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.me(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('AccountService.updateProfile', () => {
  const picture = 'data:image/jpeg;base64,AAAA';

  it('trims the name', async () => {
    const { prisma, service } = setup();
    prisma.user.update.mockResolvedValue({ id: 2 });

    await service.updateProfile(2, { name: '  Sara Ali ' });

    expect(prisma.user.update.mock.calls[0][0].data).toEqual({ name: 'Sara Ali' });
  });

  it('saves a new picture', async () => {
    const { prisma, service } = setup();
    prisma.user.update.mockResolvedValue({ id: 2 });

    await service.updateProfile(2, { avatarUrl: picture });

    expect(prisma.user.update.mock.calls[0][0].data).toEqual({ avatarUrl: picture });
  });

  it('removes the picture when null is sent', async () => {
    const { prisma, service } = setup();
    prisma.user.update.mockResolvedValue({ id: 2 });

    await service.updateProfile(2, { avatarUrl: null });

    expect(prisma.user.update.mock.calls[0][0].data).toEqual({ avatarUrl: null });
  });

  it('rejects an empty name', async () => {
    const { prisma, service } = setup();

    await expect(service.updateProfile(2, { name: '   ' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects a request with nothing to update', async () => {
    const { service } = setup();

    await expect(service.updateProfile(2, {})).rejects.toBeInstanceOf(BadRequestException);
  });
});