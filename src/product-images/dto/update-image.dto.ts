import { IsString, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateImageDto {
  @ApiPropertyOptional({ description: 'Alternative text for the image' })
  @IsOptional()
  @IsString()
  alt_text?: string;

  @ApiPropertyOptional({ description: 'Set as primary image' })
  @IsOptional()
  @IsBoolean()
  is_primary?: boolean;

  @ApiPropertyOptional({ description: 'Display order' })
  @IsOptional()
  @IsInt()
  @Min(0)
  display_order?: number;
}
