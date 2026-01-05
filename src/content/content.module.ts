import { Module } from '@nestjs/common';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { S3Service } from '../storage/s3.service';

@Module({
  providers: [ContentService, S3Service],
  controllers: [ContentController],
})
export class ContentModule {}
