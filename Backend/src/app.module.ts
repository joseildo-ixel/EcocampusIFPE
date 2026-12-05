import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './database/database.config';
import { ObjetosModule } from './objetos/objetos.module';
import { ColetorModule } from './coletor/coletor.module';
import { UsuariosModule } from './usuario/usuarios.module';
import { DescarteModule } from './Descarte/descarte.module';
import { AuthModule } from './auth/auth.module';
import { SaudeModule } from './saude/saude.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        redact: {
          paths: [
            'req.headers.cookie',
            'req.headers.authorization',
            'req.body.password',
            'req.body.senha',
            'res.headers["set-cookie"]',
            'password',
            'senha',
            'senhaHash',
            '*.password',
            '*.senha',
            '*.senhaHash',
          ],
          censor: '[REDACTED]',
        },
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:standard',
                },
              }
            : undefined,
      },
    }),
    TypeOrmModule.forRoot(databaseConfig),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 5 }]),
    UsuariosModule,
    ObjetosModule,
    ColetorModule,
    DescarteModule,
    AuthModule,
    SaudeModule,
  ],
})
export class AppModule {}
