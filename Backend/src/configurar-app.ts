import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

export function configurarApp(app: NestExpressApplication): void {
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
  const config = new DocumentBuilder()
    .setTitle('EcoCampusIFPE API')
    .setDescription('Documentação da API do sistema EcoCampusIFPE')
    .setVersion('1.0')
    .addCookieAuth('sid')
    .build();

  const document = SwaggerModule.createDocument(app, config);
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
