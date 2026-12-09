import { IsInt } from 'class-validator';

export class VerifyPaymentDto {
  // TEMPORARY: replaced by the logged-in staff member once login (UC-16) exists
  @IsInt()
  staffId!: number;
}