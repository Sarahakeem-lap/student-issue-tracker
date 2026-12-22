import {
  Controller,
  UseGuards,
  Body,
  Post,
  Req,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  Delete,
} from '@nestjs/common';

import { KnowledgeBaseService } from './knowledge-base.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';

interface AuthenticatedRequest {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller('knowledge-base')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class KnowledgeBaseController {
  constructor(private readonly knowledgeBaseService: KnowledgeBaseService) {}

  // Create a new article
  @Post()
  create(@Body() dto: CreateArticleDto, @Req() request: AuthenticatedRequest) {
    return this.knowledgeBaseService.create(dto, request.user.userId);
  }

  // Get all articles
  @Get()
  @Roles('ADMIN', 'STAFF')
  findAll() {
    return this.knowledgeBaseService.findAll();
  }

  // Update an existing article
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateArticleDto) {
    return this.knowledgeBaseService.update(id, dto);
  }

  // Delete an article
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.knowledgeBaseService.remove(id);
  }
  
}
