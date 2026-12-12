import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  // صورة صغيرة كـ data URL (الفرونت بيصغّرها قبل الإرسال)، أو null لحذفها
  @IsOptional()
  @IsString()
  @Matches(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, {
    message: 'avatarUrl must be a PNG, JPEG or WebP data URL',
  })
  @MaxLength(90000)
  avatarUrl?: string | null;
}