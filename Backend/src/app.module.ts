import { Module } from '@nestjs/common';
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