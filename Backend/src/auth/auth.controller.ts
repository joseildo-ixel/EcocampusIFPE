import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService, UsuarioAutenticado } from './auth.service';

class CredenciaisDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(1)
  senha: string;
}

@Controller('api/sessao')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async criarSessao(
    @Body() credenciais: CredenciaisDto,
    @Req() req: Request,
  ): Promise<UsuarioAutenticado> {
    const usuario = await this.authService.autenticar(
      credenciais.email,
      credenciais.senha,
    );

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    req.session.usuarioId = usuario.id;
    req.session.role = usuario.role;
    return usuario;
  }

  @Get()
  async obterSessao(@Req() req: Request): Promise<UsuarioAutenticado> {
    const usuarioId = req.session?.usuarioId;
    if (!usuarioId) {
      throw new UnauthorizedException();
    }

    return this.authService.buscarUsuarioAtivo(usuarioId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async encerrarSessao(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    res.clearCookie('sid');
  }
}
