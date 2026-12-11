import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { SendMessageDto } from './dto/send-message.dto.js';

@Injectable()
export class ChatService {
  private readonly log = new Logger(ChatService.name);
  private readonly url = process.env.AGENT_URL ?? 'http://localhost:8000';

  async start() {
    const data = await this.post('/start_conversation', {});
    return { conversationId: data.conversation_id as string };
  }

  async send(dto: SendMessageDto) {
    const reply = await this.post('/chat', {
      conversation_id: dto.conversationId,
      message: dto.message,
    });

    // When a staff member is needed, also pull out the national ID / ticket code
    // so the UI can pre-fill the "open a ticket" form for the student to confirm.
    let extracted: { nationalId: string | null; ticketCode: string | null } | null = null;
    if (reply.needs_staff) {
      const info = await this.post('/extract', { text: dto.message });
      extracted = { nationalId: info.national_id, ticketCode: info.ticket_code };
    }

    return {
      answer: reply.answer as string,
      sources: reply.sources as number[],
      articles: (reply.articles ?? []) as { id: number; title: string }[],
      needsStaff: reply.needs_staff as boolean,
      extracted,
    };
  }

  private async post(path: string, body: unknown) {
    try {
      const res = await fetch(`${this.url}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) throw new Error(`agent responded ${res.status}`);
      return await res.json();
    } catch (e) {
      // never log the message body: it may contain a national ID
      this.log.error(`agent ${path} failed: ${(e as Error).message}`);
      throw new ServiceUnavailableException('المساعد غير متاح حاليًا، حاولي مرة أخرى');
    }
  }
}