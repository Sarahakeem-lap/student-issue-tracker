import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CommentType, Prisma, Role, TicketStatus } from '@prisma/client';
import { randomInt } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { ClassifierService } from './classifier.service.js';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto.js';
import { EmailNotificationsService } from '../email/email-notifications.service.js';

//allowed transitions (from the Ticket State Diagram)
const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: [TicketStatus.IN_PROGRESS],
  IN_PROGRESS: [TicketStatus.RESOLVED, TicketStatus.REJECTED],
  RESOLVED: [],
  REJECTED: [],
};
@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService,
    private readonly classifier: ClassifierService,
    private readonly emailNotifications: EmailNotificationsService,

  ) {}

  // Random, not sequential, so codes can't be guessed by counting.
  private generateCode(): string {
    return `TKT-${randomInt(100000, 1000000)}`;
  }

  async create(dto: CreateTicketDto, userId: number) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('Student profile not found');

    if (dto.nationalId && profile.nationalId !== dto.nationalId) {
      throw new BadRequestException('National ID does not match your account');
    }

    const categoryName =
      dto.category ??
      (await this.classifier.classify(`${dto.title}\n${dto.description}`));

    const category = await this.prisma.ticketCategory.findUnique({
      where: { name: categoryName },
    });
    if (!category) throw new BadRequestException('Unknown category');

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const ticket = await this.prisma.ticket.create({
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
          select: {id: true, trackingCode: true, status: true, createdAt: true },
        });

        await this.notifyStaff(ticket.id, ticket.trackingCode);
        return ticket;
      } catch (e) {
        // P2002 = the random code already exists, try another one
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') continue;
        throw e;
      }
    }
    throw new InternalServerErrorException('Could not generate a ticket code');
  }

  // In-app notification for admins and staff who can view tickets
  private async notifyStaff(ticketId: number, code: string) {
    try {
      const users = await this.prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            { role: Role.ADMIN },
            { role: Role.STAFF, staffProfile: { is: { permissions: { has: 'VIEW_TICKETS' } } } },
          ],
        },
        select: { id: true },
      });

      await this.prisma.notification.createMany({
        data: users.map((u) => ({
          userId: u.id,
          type: 'TICKET_CREATED' as const,
          message: `New ticket ${code}`,
          ticketId,
        })),
      });
    } catch (e) {
      // the ticket is still created even if the notification fails
      console.error('Ticket notification failed', e);
    }
  }

  async findAll(category?: string) {
    const tickets = await this.prisma.ticket.findMany({
      where: category ? { category: { name: category } } : undefined,
      select: {
        id: true,
        trackingCode: true,
        title: true,
        status: true,
        needsClarification: true,
        createdAt: true,
        category: { select: { name: true } },
        student: {
          select: { name: true, studentProfile: { select: { studentCode: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      tickets,
      message:
        tickets.length === 0 && category
          ? 'No tickets found in this category'
          : null,
    };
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

  async updateStatus(id: number, dto: UpdateTicketStatusDto) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');

    const staff = await this.prisma.user.findUnique({ where: { id: dto.staffId } });
    if (!staff || (staff.role !== Role.STAFF && staff.role !== Role.ADMIN)) {
      throw new BadRequestException('Only staff can update a ticket');
    }

    if (!ALLOWED_TRANSITIONS[ticket.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change status from ${ticket.status} to ${dto.status}`,
      );
    }

    const comment = dto.comment?.trim();
    if (dto.status === TicketStatus.RESOLVED && !comment) {
      throw new BadRequestException('A resolution comment is required');
    }

    const update = this.prisma.ticket.update({
      where: { id },
      data: {
        status: dto.status,
        staffId: dto.staffId,
        history: {
          create: {
            oldStatus: ticket.status,
            newStatus: dto.status,
            changedById: dto.staffId,
          },
        },
        ...(comment && {
          comments: {
            create: {
              content: comment,
              commentType:
                dto.status === TicketStatus.RESOLVED
                  ? CommentType.RESOLUTION
                  : CommentType.INTERNAL,
              authorId: dto.staffId,
            },
          },
        }),
      },
      select: { id: true, trackingCode: true, status: true, updatedAt: true },
    });

    // NEW: only a resolution sends an email; other status changes behave as before.
    if (dto.status !== TicketStatus.RESOLVED) return update;

    const student = await this.prisma.user.findUnique({
      where: { id: ticket.studentId },
      select: { id: true, email: true },
    });
    if (!student) return update;

    // the status change and the email record are saved together or not at all
    const [updated, emailRow] = await this.prisma.$transaction([
      update,
      this.prisma.emailNotification.create({
        data: {
          userId: student.id,
          emailAddress: student.email,
          ticketId: id,
          message:
            `تم حل تذكرتك ${ticket.trackingCode}.\n\nرد شؤون الطلاب:\n${comment ?? ''}\n\n` +
            `---\nYour ticket ${ticket.trackingCode} has been resolved.\n\n` +
            `Response from Student Affairs:\n${comment ?? ''}`,
        },
      }),
    ]);

    // send only after the commit; not awaited, and send() never throws
    if (emailRow?.id) void this.emailNotifications.send(emailRow.id);
    return updated;
  }

  async findOne(id: number) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        trackingCode: true,
        title: true,
        description: true,
        status: true,
        needsClarification: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        student: {
          select: { name: true, email: true, studentProfile: { select: { studentCode: true } } },
        },
        history: {
          select: { oldStatus: true, newStatus: true, changedAt: true },
          orderBy: { changedAt: 'asc' },
        },
        comments: {
          select: { content: true, commentType: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        },
        attachments: {
          select: {
            id: true,
            fileName: true,
            fileType: true,
            fileSize: true,
            uploadedAt: true,
            paymentReceipt: {
              select: {
                id: true,
                transactionId: true,
                verifications: {
                  select: { verificationResult: true, checkedAt: true },
                  orderBy: { checkedAt: 'desc' },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async findMine(userId: number) {
    return this.prisma.ticket.findMany({
      where: { studentId: userId },
      select: {
        id: true,
        trackingCode: true,
        title: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStudentProfile(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        studentProfile: {
          select: {
            studentCode: true,
            faculty: true,
            department: true,
          },
        },
      },
    });
  }

  async requestClarification(id: number, message: string, staffId: number) {
    const text = message.trim();
    if (!text) throw new BadRequestException('A message is required');

    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        trackingCode: true,
        student: { select: { id: true, email: true } },
      },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');

    // التلاتة يتنفذوا مع بعض أو ولا واحد
    const results = await this.prisma.$transaction([
      this.prisma.ticket.update({ where: { id }, data: { needsClarification: true } }),
      this.prisma.ticketComment.create({
        data: {
          ticketId: id,
          authorId: staffId,
          content: `Clarification requested: ${text}`,
          commentType: CommentType.INTERNAL,
        },
      }),
      // UC-06: إشعار للطالب (بحالة PENDING لحد ما خدمة الإيميل تبعته)
      this.prisma.emailNotification.create({
        data: {
          userId: ticket.student.id,
          emailAddress: ticket.student.email,
          ticketId: id,
          message: text,
        },
      }),
    ]);
    // NEW: send only after the transaction committed. Not awaited, so the staff
    // member does not wait for SMTP; send() never throws.
    const emailRow = results?.[2];
    if (emailRow?.id) void this.emailNotifications.send(emailRow.id);
    return { ok: true };
  }

  async markClarified(id: number) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');

    return this.prisma.ticket.update({
      where: { id },
      data: { needsClarification: false },
      select: { id: true, needsClarification: true },
    });
  }
}