import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

let server: any = null;

export default async function bootstrapServer() {
  if (server) return server;

  const app = await NestFactory.create(AppModule, { logger: false });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableCors();

  await app.init();

  server = app.getHttpAdapter().getInstance();
  return server;
}
