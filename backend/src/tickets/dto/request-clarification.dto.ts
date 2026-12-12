import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RequestClarificationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  message!: string;
}