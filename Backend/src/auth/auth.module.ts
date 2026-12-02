import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from '../usuario/entities/usuario.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AutenticadoGuard } from './autenticado.guard';
import { PapeisGuard } from './papeis.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Usuario])],
  controllers: [AuthController],
  providers: [AuthService, AutenticadoGuard, PapeisGuard],
  exports: [AuthService, AutenticadoGuard, PapeisGuard],
})
export class AuthModule {}
