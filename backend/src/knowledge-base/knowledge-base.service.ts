import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';

@Injectable()
export class KnowledgeBaseService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new article
  async create(dto: CreateArticleDto, userId: number) {
    return this.prisma.knowledgeArticle.create({
      data: {
        title: dto.title,
        content: dto.content,
        createdById: userId,
      },
    });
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
    return this.prisma.knowledgeArticle.update({
      where: { id },
      data: dto,
    });
  }

  // Delete an article
  async remove(id: number) {
    return this.prisma.knowledgeArticle.delete({
      where: { id },
    });
  }
}
