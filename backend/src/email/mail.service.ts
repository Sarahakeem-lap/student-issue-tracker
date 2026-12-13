import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly from =
    process.env.MAIL_FROM ?? 'Student Affairs <no-reply@student-affairs.local>';

  readonly configured = Boolean(process.env.SMTP_HOST);

  constructor() {
    if (!this.configured) {
      this.log.warn('SMTP_HOST is not set: emails will be recorded as SKIPPED, not sent');
      this.transporter = null;
      return;
    }
    const port = Number(process.env.SMTP_PORT ?? 587);
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
  }

  async send(to: string, subject: string, text: string, html: string) {
    if (!this.transporter) throw new Error('SMTP is not configured');
    await this.transporter.sendMail({ from: this.from, to, subject, text, html });
  }
}