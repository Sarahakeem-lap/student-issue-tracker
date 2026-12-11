import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { PrismaService } from '../prisma/prisma.service.js';

// The type is decided from the file's first bytes, never from what the client claims.
const TYPES = [
  { mime: 'image/jpeg', ext: 'jpg', magic: [0xff, 0xd8, 0xff] },
  { mime: 'image/png', ext: 'png', magic: [0x89, 0x50, 0x4e, 0x47] },
  { mime: 'application/pdf', ext: 'pdf', magic: [0x25, 0x50, 0x44, 0x46] },
];

@Injectable()
export class AttachmentsService {
  private readonly dir = process.env.UPLOAD_DIR ?? join(process.cwd(), 'uploads');

  constructor(private readonly prisma: PrismaService) {}

  async upload(ticketId: number, userId: number, file: Express.Multer.File, transactionId?: string) {
    if (!file) throw new BadRequestException('A file is required');

    const type = TYPES.find((t) => t.magic.every((b, i) => file.buffer[i] === b));
    if (!type) throw new BadRequestException('Only JPG, PNG or PDF files are allowed');

    // 404 (not 403) so nobody can probe which ticket ids exist
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
      select: { studentId: true },
    });
    if (!ticket || ticket.studentId !== userId) throw new NotFoundException('Ticket not found');

    await mkdir(this.dir, { recursive: true });
    const stored = `${randomUUID()}.${type.ext}`; // never use the client's file name on disk
    await writeFile(join(this.dir, stored), file.buffer);

    // multer decodes names as latin1; this restores Arabic names
    const fileName = basename(Buffer.from(file.originalname, 'latin1').toString('utf8')).slice(0, 100);

    try {
      return await this.prisma.attachment.create({
        data: {
          fileName,
          filePath: stored,
          fileType: type.mime,
          fileSize: file.size,
          ticketId,
          ...(transactionId ? { paymentReceipt: { create: { transactionId } } } : {}),
        },
        select: { id: true, fileName: true, fileType: true, fileSize: true, uploadedAt: true },
      });
    } catch (e) {
      await unlink(join(this.dir, stored)).catch(() => undefined);
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('This transaction number was already submitted');
      }
      throw e;
    }
  }
}