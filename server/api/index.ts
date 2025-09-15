import type { VercelRequest, VercelResponse } from '@vercel/node';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';
import { corsOptions } from '../src/common/constants/cors';
import compression from 'compression';
import * as express from 'express';

let server: express.Express | null = null;

async function bootstrap(): Promise<express.Express> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors(corsOptions);
  app.use(compression());
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  await app.init();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return app.getHttpAdapter().getInstance();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (server === null) {
    server = await bootstrap();
  }
  // Delegate to Nest's underlying Express instance
  (server as unknown as (req: VercelRequest, res: VercelResponse) => void)(
    req,
    res,
  );
}
