import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { MailService } from './mail.service.js';

// HTML-escape text that people typed before it goes into an email body
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

@Injectable()
export class EmailNotificationsService {
  private readonly log = new Logger(EmailNotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  /**
   * Sends an EmailNotification row that already exists (created by the tickets
   * service). Never throws: a mail problem must not break the status change.
   */
  async send(id: number): Promise<void> {
    try {
      // Claim the row so a double save cannot send the email twice.
      const claimed = await this.prisma.emailNotification.updateMany({
        where: { id, status: 'PENDING' },
        data: { status: 'SENDING' },
      });
      if (claimed.count === 0) return;

      const n = await this.prisma.emailNotification.findUnique({
        where: { id },
        select: {
          emailAddress: true,
          message: true,
          ticket: { select: { trackingCode: true } },
        },
      });
      if (!n) return;

      if (!this.mail.configured) {
        await this.prisma.emailNotification.update({ where: { id }, data: { status: 'SKIPPED' } });
        return;
      }

      const code = n.ticket?.trackingCode;
      const subject = code
        ? `Student Affairs: update on ticket ${code} | تحديث على تذكرتك ${code}`
        : 'Student Affairs | شؤون الطلاب';
      const html =
        `<div dir="auto" style="font-family:Arial,sans-serif;line-height:1.6;white-space:pre-wrap">` +
        `${esc(n.message)}</div>`;

      try {
        await this.mail.send(n.emailAddress, subject, n.message, html);
        await this.prisma.emailNotification.update({
          where: { id },
          data: { status: 'SENT', sentAt: new Date() },
        });
      } catch (e) {
        this.log.error(`email ${id} failed: ${(e as Error).message}`);
        await this.prisma.emailNotification.update({ where: { id }, data: { status: 'FAILED' } });
      }
    } catch (e) {
      this.log.error(`send(${id}) failed: ${(e as Error).message}`);
    }
  }
}