import { IsOptional, IsString } from 'class-validator';

export class FilterTicketsDto {
  @IsOptional()
  @IsString()
  category?: string;
}