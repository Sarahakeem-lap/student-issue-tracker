import { TicketStatus } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateTicketStatusDto {
  // TEMPORARY: replaced by the logged-in staff member once login (UC-16) exists
  @IsInt()
  staffId!: number;

  @IsEnum(TicketStatus)
  status!: TicketStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comment?: string;
}