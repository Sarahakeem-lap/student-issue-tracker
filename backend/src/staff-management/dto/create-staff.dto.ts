import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  IsArray,
  IsEnum,
  ArrayNotEmpty,
  IsBoolean,
} from 'class-validator';

import { StaffPermission } from '@prisma/client';

export class CreateStaffDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  department!: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(StaffPermission, { each: true })
  permissions!: StaffPermission[];

  @IsBoolean()
  isActive!: boolean;
}
