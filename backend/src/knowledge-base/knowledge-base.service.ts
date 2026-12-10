import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { AgentKnowledgeClient } from './agent-knowledge.client.js';

@Injectable()
export class KnowledgeBaseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly agent: AgentKnowledgeClient,
  ) {}

  // Create a new article
  async create(dto: CreateArticleDto, userId: number) {
    const article = await this.prisma.knowledgeArticle.create({
      data: {
        title: dto.title,
        content: dto.content,
        createdById: userId,
      },
    });

    try {
      await this.agent.ingest(article);
    } catch (e) {
      await this.prisma.knowledgeArticle.delete({
        where: { id: article.id },
      });

      throw e;
    }

    return article;
  }

  // Get all articles
  async findAll() {
    return this.prisma.knowledgeArticle.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }


  // Update an existing article
  async update(id: number, dto: UpdateArticleDto) {
    const existingArticle = await this.prisma.knowledgeArticle.findUnique({
      where: { id },
    });

    if (!existingArticle) {
      throw new NotFoundException('Article not found');
    }

    const updatedArticle = await this.prisma.knowledgeArticle.update({
      where: { id },
      data: dto,
    });

    await this.agent.ingest(updatedArticle);

    return updatedArticle;
  }

  // Delete an article
  async remove(id: number) {
   const article = await this.prisma.knowledgeArticle.findUnique({
     where: { id },
  });

   if (!article) {
    throw new NotFoundException('Article not found');
  }

   await this.agent.remove(id);

   return this.prisma.knowledgeArticle.delete({
    where: { id },
  });
}
}
