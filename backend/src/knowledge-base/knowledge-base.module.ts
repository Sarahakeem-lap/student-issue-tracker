import { Module } from '@nestjs/common';
import { KnowledgeBaseController } from './knowledge-base.controller.js';
import { KnowledgeBaseService } from './knowledge-base.service.js';
import { AgentKnowledgeClient } from './agent-knowledge.client.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [KnowledgeBaseController],
  providers: [KnowledgeBaseService, AgentKnowledgeClient],
})
export class KnowledgeBaseModule {}
