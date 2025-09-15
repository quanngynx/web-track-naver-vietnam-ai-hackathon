import * as express from 'express';
import compression from 'compression';

import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app.module';
import { corsOptions } from './common/constants/cors';
import { _PORT_SERVER } from './common/venv';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors(corsOptions);

  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     transform: true,
  //     whitelist: true,
  //     forbidNonWhitelisted: true,
  //   }),
  // );

  app.use(compression());
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  await app.listen(_PORT_SERVER ?? 3009);
  console.log(`Server is running on port ${_PORT_SERVER ?? 3009}`);
  console.log(`http://localhost:${_PORT_SERVER ?? 3009}`);
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
