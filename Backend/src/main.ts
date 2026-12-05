import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import * as session from 'express-session';
import { AppModule } from './app.module';
import { configurarApp } from './configurar-app';

async function bootstrap() {
  if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET deve ser configurado em produção');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  app.useLogger(app.get(Logger));

  app.use(
    session({
      name: 'sid',
      secret: process.env.SESSION_SECRET || 'dev-secret-ecocampus-ifpe',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      },
    }),
  );

  configurarApp(app);

  await app.listen(Number(process.env.PORT) || 3000);
}

void bootstrap();
