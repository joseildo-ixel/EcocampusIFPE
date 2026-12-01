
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
} from '@nestjs/swagger';

import { ColetorService } from './coletor.service';
import { CreateColetorDto } from './dto/create-coletor.dto';
import { UpdateColetorDto } from './dto/update-coletor.dto';
import { ListColetoresQueryDto } from './dto/list-coletores-query.dto';
import { AddColetorVolumeDto } from './dto/add-coletor-volume.dto';

@ApiTags('Coletores')
@Controller('api/coletor')
export class ColetorController {
  constructor(private readonly coletorService: ColetorService) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar um novo coletor' })
  @ApiBody({
    schema: {
      example: {
        localizacao: 'Bloco A - IFPE Campus Palmares',
        capacidadeMaxima: 100,
        ativo: true,
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Coletor cadastrado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos.' })
  create(@Body() createColetorDto: CreateColetorDto) {
    return this.coletorService.create(createColetorDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar coletores com filtros e paginação',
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
    name: 'localizacao',
    required: false,
    description: 'Filtrar pela localização do coletor',
    example: 'Bloco A',
  })
  @ApiQuery({
    name: 'ativo',
    required: false,
    description: 'Filtrar pelo estado de atividade',
    example: true,
  })
  @ApiResponse({ status: 200, description: 'Lista de coletores retornada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Parâmetros de consulta inválidos.' })
  findAll(@Query() query: ListColetoresQueryDto) {
    return this.coletorService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar coletor pelo ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID do coletor',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Coletor encontrado com sucesso.' })
  @ApiResponse({ status: 400, description: 'ID inválido.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.coletorService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar dados de um coletor' })
  @ApiParam({
    name: 'id',
    description: 'UUID do coletor que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    schema: {
      example: {
        localizacao: 'Bloco B - IFPE Campus Palmares',
        capacidadeMaxima: 150,
        ativo: true,
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Coletor atualizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateColetorDto,
  ) {
    return this.coletorService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir um coletor' })
  @ApiParam({
    name: 'id',
    description: 'UUID do coletor que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Coletor excluído com sucesso.' })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.coletorService.remove(id);
  }

  @Post(':id/atualizar')
  @ApiOperation({ summary: 'Adicionar volume ao coletor' })
  @ApiParam({
    name: 'id',
    description: 'UUID do coletor',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    schema: {
      example: {
        volume: 15.5,
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Volume atualizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Volume inválido ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  atualizarVolume(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddColetorVolumeDto,
  ) {
    return this.coletorService.atualizarVolume(id, dto.volume);
  }

  @Post(':id/reset')
  @ApiOperation({ summary: 'Zerar o volume atual do coletor' })
  @ApiParam({
    name: 'id',
    description: 'UUID do coletor',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 201, description: 'Volume do coletor zerado com sucesso.' })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Coletor não encontrado.' })
  resetar(@Param('id', ParseUUIDPipe) id: string) {
    return this.coletorService.resetar(id);
  }
}
