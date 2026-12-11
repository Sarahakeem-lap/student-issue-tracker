import { IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';

export class CreateTicketDto {
  @IsOptional()
  @Matches(/^[23]\d{13}$/, { message: 'nationalId must be a valid 14-digit national ID' })
  nationalId!: string;

  @IsString()
  @Length(3, 150)
  title!: string;

  @IsString()
  @Length(10, 2000)
  description!: string;

  @IsOptional()
  
  @IsIn(['Financial', 'Academic Registration', 'Technical Support', 'General Inquiry'])
  category?: 'Financial' | 'Academic Registration' | 'Technical Support' | 'General Inquiry';
}