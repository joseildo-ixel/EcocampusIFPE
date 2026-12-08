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
  ApiProperty,
} from '@nestjs/swagger';

class CredenciaisDto {
  @ApiProperty({ format: 'email', example: 'usuario@ecocampusifpe.local' })
  @IsEmail()
  email: string;

  @ApiProperty({ type: String, format: 'password', example: 'Senha descartável' })
  @IsString()
  @MinLength(1)
  senha: string;
}

class UsuarioSessaoResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({ example: 'João da Silva' })
  nome: string;

  @ApiProperty({ format: 'email', example: 'usuario@ecocampusifpe.local' })
  email: string;

  @ApiProperty({ enum: ['admin', 'usuario', 'coletor'], example: 'usuario' })
  role: string;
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
    type: CredenciaisDto,
    examples: {
      credenciais: {
        summary: 'Credenciais do usuário',
        value: {
          email: 'usuario@ecocampusifpe.local',
          senha: 'Senha descartável',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Login realizado; cookie sid criado.',
    type: UsuarioSessaoResponseDto,
  })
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
  @ApiResponse({
    status: 200,
    description: 'Dados do usuário ativo da sessão.',
    type: UsuarioSessaoResponseDto,
  })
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
