import { Module } from '@nestjs/common';
import { HeroSectionController } from './hero-section.controller';
import { HeroSectionService } from './hero-section.service';
import { S3Service } from '../storage/s3.service';

@Module({
  controllers: [HeroSectionController],
  providers: [HeroSectionService, S3Service],
})
export class HeroSectionModule {}
