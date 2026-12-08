import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import * as connectPgSimpleModule from 'connect-pg-simple';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as sessionModule from 'express-session';
import { Pool } from 'pg';
import helmet from 'helmet';

const session =
  (sessionModule as unknown as { default?: typeof sessionModule }).default ??
  sessionModule;
const connectPgSimple =
  (
    connectPgSimpleModule as unknown as {
      default?: typeof connectPgSimpleModule;
    }
  ).default ?? connectPgSimpleModule;

export function configurarApp(app: NestExpressApplication): void {
  app.set('trust proxy', 1);

  const ssl =
    process.env.DB_SSL?.toLowerCase() === 'true'
      ? { rejectUnauthorized: false }
      : undefined;
  const pool = new Pool({
    ...(process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          host: process.env.DB_HOST || '127.0.0.1',
          port: Number(process.env.DB_PORT || 5433),
          user: process.env.DB_USERNAME || 'postgres',
          password: process.env.DB_PASSWORD || 'senha123',
          database: process.env.DB_NAME || 'ecocampus',
        }),
    ...(ssl ? { ssl } : {}),
  });
  const PgSessionStore = connectPgSimple(session);

  app.use(
    session({
      name: 'sid',
      secret: process.env.SESSION_SECRET || 'dev-secret-ecocampus-ifpe',
      resave: false,
      saveUninitialized: false,
      store: new PgSessionStore({
        pool,
        tableName: 'sessao',
        createTableIfMissing: false,
      }),
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      },
    }),
  );

  // Cabeçalhos de segurança.
  app.use(helmet());

  // Limite do corpo das requisições JSON.
  app.useBodyParser('json', { limit: '20kb' });

  // CORS explícito com suporte a credenciais.
  app.enableCors({
    origin: (process.env.CORS_ORIGENS ?? '').split(',').filter(Boolean),
    credentials: true,
  });

  // Documentação Swagger com autenticação por cookie de sessão.
  const document = criarDocumentoOpenApi(app);
  SwaggerModule.setup('api/docs', app, document);

  // Validação automática dos DTOs.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

export function criarDocumentoOpenApi(app: NestExpressApplication) {
  const config = new DocumentBuilder()
    .setTitle('EcoCampusIFPE API')
    .setDescription('Documentação da API do sistema EcoCampusIFPE')
    .setVersion('1.0')
    .addCookieAuth('sid')
    .build();

  return SwaggerModule.createDocument(app, config);
}
