import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAttributeDto {
  @ApiProperty({ description: 'Attribute name (e.g., Size, Color, Material)' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Attribute value (e.g., Large, Red, Cotton)' })
  @IsString()
  value: string;
}
