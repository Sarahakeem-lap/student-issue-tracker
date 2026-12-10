import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

@Injectable()
export class AgentKnowledgeClient {
  private readonly log = new Logger(AgentKnowledgeClient.name);

  private readonly url =
    process.env.AGENT_URL ?? 'http://localhost:8000';

  ingest(article: { id: number; title: string; content: string }) {
    return this.call('POST', '/ingest', {
      article_id: article.id,
      title: article.title,
      content: article.content,
    });
  }

  remove(id: number) {
    return this.call('DELETE', `/ingest/${id}`);
  }

  private async call(method: string, path: string, body?: unknown) {
    try {
      const res = await fetch(`${this.url}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-Agent-Key': process.env.AGENT_API_KEY ?? '',
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60000),
      });

      if (!res.ok) {
        throw new Error(`agent responded ${res.status}`);
      }
    } catch (e) {
      this.log.error(
        `agent ${method} ${path} failed: ${(e as Error).message}`,
      );

      throw new ServiceUnavailableException(
        'Could not update the AI knowledge index',
      );
    }
  }
}
