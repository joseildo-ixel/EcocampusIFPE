
import {
  Body,
  Controller,
  Delete,
  Get,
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
import { UseGuards } from '@nestjs/common';

import { ObjetosService } from './objetos.service';
import { CreateObjetoDto } from './dto/create-objeto.dto';
import { UpdateObjetoDto } from './dto/update-objeto.dto';
import { ListObjetosQueryDto } from './dto/list-objetos-query.dto';
import { AutenticadoGuard } from '../auth/autenticado.guard';
import { PapeisGuard } from '../auth/papeis.guard';
import { Papeis } from '../auth/papeis.decorator';
import { UsuarioRole } from '../common/enums/usuario-role.enum';
import {
  ObjetoPageResponseDto,
  ObjetoResponseDto,
} from './dto/objeto-response.dto';
import { DeleteResponseDto } from '../common/dto/delete-response.dto';

@ApiTags('Objetos')
@Controller('objetos')
export class ObjetosController {
  constructor(private readonly objetosService: ObjetosService) {}

  @Post()
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Cadastrar um novo objeto' })
  @ApiBody({
    type: CreateObjetoDto,
    examples: {
      objeto: {
        summary: 'Novo objeto',
        value: {
          nome: 'Notebook',
          descricao: 'Notebook destinado ao descarte eletrônico',
          tipo: 'eletrônico',
          pesoKg: 2.5,
          pertencePatrimonio: false,
          ativo: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Objeto cadastrado com sucesso.',
    type: ObjetoResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Apenas administradores podem cadastrar objetos.' })
  create(@Body() createObjetoDto: CreateObjetoDto) {
    return this.objetosService.create(createObjetoDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar objetos com filtros e paginação',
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
    description: 'Filtrar objetos pelo nome',
    example: 'Notebook',
  })
  @ApiQuery({
    name: 'tipo',
    type: String,
    required: false,
    description: 'Filtrar objetos pelo tipo',
    example: 'eletrônico',
  })
  @ApiQuery({
    name: 'ativo',
    type: Boolean,
    required: false,
    description: 'Filtrar objetos pelo estado de atividade',
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de objetos retornada com sucesso.',
    type: ObjetoPageResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Parâmetros de consulta inválidos.',
  })
  findAll(@Query() query: ListObjetosQueryDto) {
    return this.objetosService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar objeto pelo ID' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do objeto',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Objeto encontrado com sucesso.',
    type: ObjetoResponseDto,
  })
  @ApiResponse({ status: 400, description: 'ID inválido.' })
  @ApiResponse({ status: 404, description: 'Objeto não encontrado.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.objetosService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Atualizar dados de um objeto' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do objeto que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: UpdateObjetoDto,
    examples: {
      objeto: {
        summary: 'Campos atualizados',
        value: {
          nome: 'Notebook atualizado',
          descricao: 'Notebook revisado para descarte',
          tipo: 'eletrônico',
          pesoKg: 2.8,
          pertencePatrimonio: false,
          ativo: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Objeto atualizado com sucesso.',
    type: ObjetoResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Objeto não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Apenas administradores podem atualizar objetos.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateObjetoDto: UpdateObjetoDto,
  ) {
    return this.objetosService.update(id, updateObjetoDto);
  }

  @Delete(':id')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Excluir um objeto' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do objeto que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Objeto excluído com sucesso.',
    type: DeleteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Objeto não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Apenas administradores podem excluir objetos.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.objetosService.remove(id);
  }
}
