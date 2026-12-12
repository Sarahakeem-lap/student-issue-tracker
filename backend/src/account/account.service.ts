import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        staffProfile: { select: { department: true, permissions: true } },
      },
    });
    if (!user) throw new NotFoundException('Account not found');
    return user;
  }

  // الاسم والصورة بس (الإيميل والباسورد مش بيتغيروا من هنا)
  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const data: Prisma.UserUpdateInput = {};

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) throw new BadRequestException('Name is required');
      data.name = name;
    }
    if (dto.avatarUrl !== undefined) data.avatarUrl = dto.avatarUrl; // null بيمسح الصورة
    if (Object.keys(data).length === 0) throw new BadRequestException('Nothing to update');

    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, name: true, email: true, role: true, avatarUrl: true },
    });
  }
}