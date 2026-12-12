import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role, StaffPermission } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class StudentRecordsService {
  constructor(private prisma: PrismaService) {}

  // ADMIN يعدّي، STAFF لازم يكون معاه الصلاحية
  private async assertAllowed(user: { id: number; role: Role }) {
    if (user.role === Role.ADMIN) return;
    const profile = await this.prisma.staffProfile.findUnique({
      where: { userId: user.id },
    });
    if (!profile?.permissions.includes(StaffPermission.VIEW_TICKETS)) {
      throw new ForbiddenException('You do not have permission to view student records');
    }
  }

  async search(user: { id: number; role: Role }, search?: string, page = 1, limit = 10) {
    await this.assertAllowed(user);

    const q = search?.trim();
    const where: Prisma.StudentProfileWhereInput = q
      ? {
          OR: [
            { studentCode: { contains: q, mode: 'insensitive' } },
            { user: { name: { contains: q, mode: 'insensitive' } } },
            { user: { email: { contains: q, mode: 'insensitive' } } },
          ],
        }
      : {};

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.studentProfile.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { studentCode: 'asc' },
        select: {
          studentCode: true,
          level: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
              _count: { select: { ticketsCreated: true } },
            },
          },
        },
      }),
      this.prisma.studentProfile.count({ where }),
    ]);

    return {
      total,
      page,
      limit,
      items: rows.map((r) => ({
        id: r.user.id,
        name: r.user.name,
        email: r.user.email,
        avatarUrl: r.user.avatarUrl,
        studentCode: r.studentCode,
        level: r.level,
        ticketsCount: r.user._count.ticketsCreated,
      })),
    };
  }

  async findOne(user: { id: number; role: Role }, studentUserId: number) {
    await this.assertAllowed(user);

    // select صريح: مفيش passwordHash ولا nationalId
    const student = await this.prisma.user.findFirst({
      where: { id: studentUserId, role: Role.STUDENT },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
        studentProfile: { select: { studentCode: true, level: true } },
        ticketsCreated: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            trackingCode: true,
            title: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!student) throw new NotFoundException('Student not found');

    return {
      id: student.id,
      name: student.name,
      email: student.email,
      avatarUrl: student.avatarUrl,
      studentCode: student.studentProfile?.studentCode ?? null,
      level: student.studentProfile?.level ?? null,
      tickets: student.ticketsCreated,
    };
  }
}