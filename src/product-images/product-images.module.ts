import { Module } from '@nestjs/common';
import { ProductImagesController } from './product-images.controller';
import { ProductImagesService } from './product-images.service';
import { PrismaModule } from '../prisma/prisma.module';
import { S3Service } from '../storage/s3.service';

@Module({
  imports: [PrismaModule],
  controllers: [ProductImagesController],
  providers: [ProductImagesService, S3Service],
  exports: [ProductImagesService],
})
export class ProductImagesModule {}
