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
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService, UsuarioAutenticado } from './auth.service';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBody,
} from '@nestjs/swagger';

class CredenciaisDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(1)
  senha: string;
}

@ApiTags('Autenticação')
@Controller('api/sessao')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Criar sessão por e-mail e senha' })
  @ApiBody({
    schema: {
      example: {
        email: 'usuario@ecocampusifpe.local',
        senha: 'Senha descartável',
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Login realizado; cookie sid criado.' })
  @ApiResponse({ status: 400, description: 'Credenciais em formato inválido.' })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas ou usuário inativo.' })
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
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Consultar a sessão atual' })
  @ApiResponse({ status: 200, description: 'Dados do usuário ativo da sessão.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou usuário inativo.' })
  async obterSessao(@Req() req: Request): Promise<UsuarioAutenticado> {
    const usuarioId = req.session?.usuarioId;
    if (!usuarioId) {
      throw new UnauthorizedException();
    }

    return this.authService.buscarUsuarioAtivo(usuarioId);
  }

  @Delete()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Encerrar a sessão atual' })
  @ApiResponse({ status: 204, description: 'Sessão destruída e cookie sid removido.' })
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
