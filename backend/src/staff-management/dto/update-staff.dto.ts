import {
  IsEmail,
  IsString,
  MaxLength,
  IsArray,
  IsEnum,
  IsBoolean,
  IsOptional,
} from 'class-validator';

import { StaffPermission } from '@prisma/client';

export class UpdateStaffDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(StaffPermission, { each: true })
  permissions?: StaffPermission[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
