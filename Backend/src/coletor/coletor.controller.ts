
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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

import { ColetorService } from './coletor.service';
import { CreateColetorDto } from './dto/create-coletor.dto';
import { UpdateColetorDto } from './dto/update-coletor.dto';
import { ListColetoresQueryDto } from './dto/list-coletores-query.dto';
import { AddColetorVolumeDto } from './dto/add-coletor-volume.dto';
import { AutenticadoGuard } from '../auth/autenticado.guard';
import { PapeisGuard } from '../auth/papeis.guard';
import { Papeis } from '../auth/papeis.decorator';
import { UsuarioRole } from '../common/enums/usuario-role.enum';
import {
  ColetorPageResponseDto,
  ColetorResponseDto,
} from './dto/coletor-response.dto';
import { DeleteResponseDto } from '../common/dto/delete-response.dto';

@ApiTags('Coletores')
@Controller('api/coletor')
export class ColetorController {
  constructor(private readonly coletorService: ColetorService) {}

  @Post()
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN, UsuarioRole.COLETOR)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Cadastrar um novo coletor' })
  @ApiBody({
    type: CreateColetorDto,
    examples: {
      coletor: {
        summary: 'Novo coletor',
        value: {
          localizacao: 'Bloco A - IFPE Campus Palmares',
          capacidadeMaxima: 100,
          ativo: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Coletor cadastrado com sucesso.',
    type: ColetorResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Operação restrita a administrador ou coletor.' })
  create(@Body() createColetorDto: CreateColetorDto) {
    return this.coletorService.create(createColetorDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar coletores com filtros e paginação',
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
    name: 'localizacao',
    type: String,
    required: false,
    description: 'Filtrar pela localização do coletor',
    example: 'Bloco A',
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
    description: 'Lista de coletores retornada com sucesso.',
    type: ColetorPageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Parâmetros de consulta inválidos.' })
  findAll(@Query() query: ListColetoresQueryDto) {
    return this.coletorService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar coletor pelo ID' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do coletor',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Coletor encontrado com sucesso.',
    type: ColetorResponseDto,
  })
  @ApiResponse({ status: 400, description: 'ID inválido.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.coletorService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN, UsuarioRole.COLETOR)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Atualizar dados de um coletor' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do coletor que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: UpdateColetorDto,
    examples: {
      coletor: {
        summary: 'Campos atualizados',
        value: {
          localizacao: 'Bloco B - IFPE Campus Palmares',
          capacidadeMaxima: 150,
          ativo: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Coletor atualizado com sucesso.',
    type: ColetorResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Operação restrita a administrador ou coletor.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateColetorDto,
  ) {
    return this.coletorService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Excluir um coletor' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do coletor que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Coletor excluído com sucesso.',
    type: DeleteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Apenas administradores podem excluir coletores.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.coletorService.remove(id);
  }

  @Post(':id/atualizar')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN, UsuarioRole.COLETOR)
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Adicionar volume ao coletor' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do coletor',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: AddColetorVolumeDto,
    examples: {
      volume: {
        summary: 'Volume adicionado em kg',
        value: {
          volume: 15.5,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Volume atualizado com sucesso.',
    type: ColetorResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Volume inválido ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Operação restrita a administrador ou coletor.' })
  atualizarVolume(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddColetorVolumeDto,
  ) {
    return this.coletorService.atualizarVolume(id, dto.volume);
  }

  @Post(':id/reset')
  @UseGuards(AutenticadoGuard, PapeisGuard)
  @Papeis(UsuarioRole.ADMIN, UsuarioRole.COLETOR)
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Zerar o volume atual do coletor' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID do coletor',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Volume do coletor zerado com sucesso.',
    type: ColetorResponseDto,
  })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Operação restrita a administrador ou coletor.' })
  resetar(@Param('id', ParseUUIDPipe) id: string) {
    return this.coletorService.resetar(id);
  }
}
