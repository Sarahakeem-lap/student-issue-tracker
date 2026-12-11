import { IsOptional, Matches } from 'class-validator';

export class UploadAttachmentDto {
  @IsOptional()
  @Matches(/^[A-Za-z0-9_-]{6,40}$/, { message: 'transactionId must be 6-40 letters, digits, - or _' })
  transactionId?: string;
}