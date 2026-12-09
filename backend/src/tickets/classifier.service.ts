import { Injectable, Logger } from '@nestjs/common';
export type CategoryName = 'Financial' | 'Academic Registration' | 'Technical Support' | 'General Inquiry';

@Injectable()
export class ClassifierService {
  private readonly log = new Logger(ClassifierService.name);
  private readonly url = process.env.AGENT_URL ?? 'http://localhost:8000';

  async classify(text: string): Promise<CategoryName> {
    try {
      const res = await fetch(`${this.url}/classify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`agent responded ${res.status}`);
      const data = await res.json();

      const allowed: CategoryName[] = ['Financial', 'Academic Registration', 'Technical Support', 'General Inquiry'];
      return allowed.includes(data.category) ? data.category : 'General Inquiry';

    } catch (e) {
      // the ticket must still be created if the agent is down
      this.log.warn(`classification failed: ${(e as Error).message}`);
      return 'General Inquiry';
    }
  }
}