import {
  Body, Controller, Param, ParseIntPipe, Post, Req,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AttachmentsService } from './attachments.service.js';
import { UploadAttachmentDto } from './dto/upload-attachment.dto.js';
import 'multer';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: string };
}

@Controller('tickets/:ticketId/attachments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STUDENT')
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentsService) {}

  // No storage option = multer keeps the file in memory (max 5MB), so we can
  // check its real content before anything is written to disk.
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024, files: 1 } }))
  upload(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadAttachmentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.attachments.upload(ticketId, req.user.userId, file, dto.transactionId);
  }
}