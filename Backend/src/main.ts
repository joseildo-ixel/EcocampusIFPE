import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Cabeçalhos de segurança e limite de corpo (HTTP 413 acima de 20kb)
  app.use(helmet());
  app.useBodyParser('json', { limit: '20kb' });

  // CORS explícito (nunca origin: true com credentials: true)
  app.enableCors({
    origin: (process.env.CORS_ORIGENS ?? '').split(',').filter(Boolean),
    credentials: true,
  });

  // Configuração da documentação Swagger
  const config = new DocumentBuilder()
    .setTitle('EcoCampusIFPE API')
    .setDescription('Documentação da API do sistema EcoCampusIFPE')
    .setVersion('1.0')
    .addCookieAuth('sid')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Validação automática dos DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(Number(process.env.PORT) || 3000);
}

void bootstrap();