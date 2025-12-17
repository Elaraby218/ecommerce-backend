import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAnnouncementDto {
  @ApiProperty({ example: 'Big Sale!' })
  @IsString()
  @IsNotEmpty()
  message_en: string;

  @ApiProperty({ example: 'خصم هائل!' })
  @IsString()
  @IsNotEmpty()
  message_ar: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
