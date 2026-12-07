
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { UseGuards, Req, ForbiddenException } from '@nestjs/common';
import type { Request } from 'express';

import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { ListUsuariosQueryDto } from './dto/list-usuarios-query.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { AutenticadoGuard } from '../auth/autenticado.guard';
import { PapeisGuard } from '../auth/papeis.guard';
import { Papeis } from '../auth/papeis.decorator';
import { UsuarioRole } from '../common/enums/usuario-role.enum';
import {
  UsuarioPageResponseDto,
  UsuarioResponseDto,
} from './dto/usuario-response.dto';
import { DeleteResponseDto } from '../common/dto/delete-response.dto';

@ApiTags('Usuários')
@Controller('usuarios')
export class UsuariosController {
  constructor(
    @Inject(UsuariosService)
    private readonly usuariosService: UsuariosService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar um novo usuário' })
  @ApiBody({
    type: CreateUsuarioDto,
    examples: {
      usuario: {
        summary: 'Novo usuário',
        value: {
          nome: 'João da Silva',
          email: 'joao@email.com',
          senha: 'senha123',
          role: 'usuario',
          ativo: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Usuário cadastrado com sucesso.',
    type: UsuarioResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou e-mail incorreto.' })
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Get()
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Listar usuários com filtros e paginação',
  })
  @ApiQuery({
    name: 'page',
    schema: { type: 'integer', minimum: 1 },
    required: false,
    description: 'Número da página (mínimo: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    schema: { type: 'integer', minimum: 1, maximum: 100 },
    required: false,
    description: 'Quantidade de registros por página (de 1 a 100)',
    example: 20,
  })
  @ApiQuery({
    name: 'nome',
    type: String,
    required: false,
    description: 'Filtrar usuários pelo nome',
    example: 'João',
  })
  @ApiQuery({
    name: 'email',
    type: String,
    required: false,
    description: 'Filtrar usuários pelo e-mail',
    example: 'joao@email.com',
  })
  @ApiQuery({
    name: 'role',
    type: String,
    required: false,
    description: 'Filtrar pela função do usuário: admin, usuario ou coletor',
    enum: ['admin', 'usuario', 'coletor'],
    example: 'usuario',
  })
  @ApiQuery({
    name: 'ativo',
    type: Boolean,
    required: false,
    description: 'Filtrar pelo estado de atividade',
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuários retornada com sucesso.',
    type: UsuarioPageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Parâmetros de consulta inválidos.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Apenas administradores podem listar usuários.' })
  findAll(@Query() query: ListUsuariosQueryDto) {
    return this.usuariosService.findAll(query);
  }

  @Get(':id')
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Buscar usuário pelo ID' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do usuário',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Usuário encontrado com sucesso.',
    type: UsuarioResponseDto,
  })
  @ApiResponse({ status: 400, description: 'ID inválido.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Usuário comum só pode consultar o próprio cadastro.' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: Request) {
    if (req.session.role !== UsuarioRole.ADMIN && req.session.usuarioId !== id) {
      throw new ForbiddenException('Você só pode consultar o seu próprio usuário');
    }
    return this.usuariosService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Atualizar dados de um usuário' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do usuário que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: UpdateUsuarioDto,
    examples: {
      usuario: {
        summary: 'Campos atualizados',
        value: {
          nome: 'João da Silva atualizado',
          email: 'joao.novo@email.com',
          senha: 'novaSenha123',
          role: 'usuario',
          ativo: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Usuário atualizado com sucesso.',
    type: UsuarioResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Papel, situação ou usuário não autorizado.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUsuarioDto,
    @Req() req: Request,
  ) {
    return this.usuariosService.update(id, dto, req.session);
  }

  @Delete(':id')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Excluir um usuário' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do usuário que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Usuário excluído com sucesso.',
    type: DeleteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Apenas administradores podem excluir usuários.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuariosService.remove(id);
  }
}
