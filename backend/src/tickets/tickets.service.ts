import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CommentType, Prisma, TicketStatus } from '@prisma/client';
import { randomInt } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { ClassifierService } from './classifier.service.js';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService,
    private readonly classifier: ClassifierService,
  ) {}

  // Random, not sequential, so codes can't be guessed by counting.
  private generateCode(): string {
    return `TKT-${randomInt(100000, 1000000)}`;
  }

  async create(dto: CreateTicketDto) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { nationalId: dto.nationalId },
    });
    if (!profile) throw new NotFoundException('Student not found');

        const categoryName =
      dto.category ??
      (await this.classifier.classify(`${dto.title}\n${dto.description}`));

    const category = await this.prisma.ticketCategory.findUnique({
      where: { name: categoryName },
    });
    if (!category) throw new BadRequestException('Unknown category');

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.ticket.create({
          data: {
            trackingCode: this.generateCode(),
            title: dto.title,
            description: dto.description,
            studentId: profile.userId,
            categoryId: category.id,
            history: {
              create: {
                oldStatus: TicketStatus.OPEN,
                newStatus: TicketStatus.OPEN,
                changedById: profile.userId,
              },
            },
          },
          select: { trackingCode: true, status: true, createdAt: true },
        });
      } catch (e) {
        // P2002 = the random code already exists, try another one
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') continue;
        throw e;
      }
    }
    throw new InternalServerErrorException('Could not generate a ticket code');
  }

  async track(code: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { trackingCode: code.trim().toUpperCase() },
      select: {
        trackingCode: true,
        title: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        history: {
          select: { oldStatus: true, newStatus: true, changedAt: true },
          orderBy: { changedAt: 'asc' },
        },
        comments: {
          where: { commentType: CommentType.RESOLUTION },
          select: { content: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!ticket) throw new NotFoundException('الكود غير صحيح');
    return ticket;
  }
}