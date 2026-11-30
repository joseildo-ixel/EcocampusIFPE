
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
} from '@nestjs/swagger';

import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { ListUsuariosQueryDto } from './dto/list-usuarios-query.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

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
    schema: {
      example: {
        nome: 'João da Silva',
        email: 'joao@email.com',
        senha: 'senha123',
        role: 'usuario',
        ativo: true,
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Usuário cadastrado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou e-mail incorreto.' })
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar usuários com filtros e paginação',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Número da página (mínimo: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Quantidade de registros por página (de 1 a 100)',
    example: 20,
  })
  @ApiQuery({
    name: 'nome',
    required: false,
    description: 'Filtrar usuários pelo nome',
    example: 'João',
  })
  @ApiQuery({
    name: 'email',
    required: false,
    description: 'Filtrar usuários pelo e-mail',
    example: 'joao@email.com',
  })
  @ApiQuery({
    name: 'role',
    required: false,
    description: 'Filtrar pela função do usuário: admin, usuario ou coletor',
    enum: ['admin', 'usuario', 'coletor'],
    example: 'usuario',
  })
  @ApiQuery({
    name: 'ativo',
    required: false,
    description: 'Filtrar pelo estado de atividade',
    example: true,
  })
  @ApiResponse({ status: 200, description: 'Lista de usuários retornada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Parâmetros de consulta inválidos.' })
  findAll(@Query() query: ListUsuariosQueryDto) {
    return this.usuariosService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar usuário pelo ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID do usuário',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Usuário encontrado com sucesso.' })
  @ApiResponse({ status: 400, description: 'ID inválido.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuariosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar dados de um usuário' })
  @ApiParam({
    name: 'id',
    description: 'UUID do usuário que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    schema: {
      example: {
        nome: 'João da Silva atualizado',
        email: 'joao.novo@email.com',
        senha: 'novaSenha123',
        role: 'usuario',
        ativo: true,
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Usuário atualizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUsuarioDto,
  ) {
    return this.usuariosService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir um usuário' })
  @ApiParam({
    name: 'id',
    description: 'UUID do usuário que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Usuário excluído com sucesso.' })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuariosService.remove(id);
  }
}
