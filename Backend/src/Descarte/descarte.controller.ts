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
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';

import { DescarteService, SessaoUsuario } from './descarte.service';
import { CreateDescarteDto } from './dto/create-descarte.dto';
import { UpdateDescarteDto } from './dto/update-descarte.dto';
import { ListDescartesQueryDto } from './dto/list-descartes-query.dto';
import { AutenticadoGuard } from '../auth/autenticado.guard';

@ApiTags('Descartes')
@Controller('descarte')
export class DescarteController {
  constructor(private readonly descarteService: DescarteService) {}

  @Post()
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Cadastrar um novo descarte' })
  @ApiBody({
    schema: {
      example: {
        tipoResiduo: 'Eletrônico',
        pesoKg: 12.5,
        status: 'pendente',
        destino: 'Centro de reciclagem',
        observacoes: 'Equipamentos eletrônicos descartados',
        usuarioId: '550e8400-e29b-41d4-a716-446655440000',
        coletorId: '550e8400-e29b-41d4-a716-446655440001',
        itens: [
          {
            objetoId: '550e8400-e29b-41d4-a716-446655440002',
            quantidade: 2,
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Descarte cadastrado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  @ApiResponse({ status: 403, description: 'Usuário comum não pode criar descarte para outro usuário.' })
  create(@Body() dto: CreateDescarteDto, @Req() req: { session?: SessaoUsuario }) {
    return this.descarteService.create(dto, req.session);
  }

  @Get()
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Listar descartes com filtros e paginação',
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
    name: 'status',
    required: false,
    description: 'Filtrar pelo status do descarte',
    enum: ['pendente', 'processado', 'finalizado'],
    example: 'pendente',
  })
  @ApiQuery({
    name: 'tipoResiduo',
    required: false,
    description: 'Filtrar pelo tipo de resíduo',
    example: 'Eletrônico',
  })
  @ApiQuery({
    name: 'usuarioId',
    required: false,
    description: 'UUID do usuário responsável',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiQuery({
    name: 'coletorId',
    required: false,
    description: 'UUID do coletor utilizado',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de descartes retornada com sucesso.',
  })
  @ApiResponse({ status: 400, description: 'Parâmetros de consulta inválidos.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  findAll(@Query() query: ListDescartesQueryDto, @Req() req: { session?: SessaoUsuario }) {
    return this.descarteService.findAll(query, req.session);
  }

  @Get('relatorio/completo')
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Gerar relatório completo de descartes',
    description: 'Retorna informações completas dos descartes cadastrados.',
  })
  @ApiResponse({
    status: 200,
    description: 'Relatório completo gerado com sucesso.',
  })
  @ApiResponse({
    status: 500,
    description: 'Erro interno ao gerar o relatório.',
  })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  gerarRelatorioCompleto(@Req() req: { session?: SessaoUsuario }) {
    return this.descarteService.gerarRelatorioCompleto(req.session);
  }

  @Get(':id')
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Buscar descarte pelo ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID do descarte',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Descarte encontrado com sucesso.' })
  @ApiResponse({ status: 400, description: 'ID inválido.' })
  @ApiResponse({ status: 404, description: 'Descarte não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: { session?: SessaoUsuario }) {
    return this.descarteService.findOne(id, req.session);
  }

  @Patch(':id')
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Atualizar dados de um descarte' })
  @ApiParam({
    name: 'id',
    description: 'UUID do descarte que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    schema: {
      example: {
        tipoResiduo: 'Papel',
        pesoKg: 8.5,
        status: 'processado',
        destino: 'Cooperativa de reciclagem',
        observacoes: 'Material separado para reciclagem',
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Descarte atualizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou UUID incorreto.' })
  @ApiResponse({ status: 404, description: 'Descarte não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDescarteDto,
    @Req() req: { session?: SessaoUsuario }
  ) {
    return this.descarteService.update(id, dto, req.session);
  }

  @Delete(':id')
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Excluir um descarte' })
  @ApiParam({
    name: 'id',
    description: 'UUID do descarte que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 200, description: 'Descarte excluído com sucesso.' })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Descarte não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: { session?: SessaoUsuario }) {
    return this.descarteService.remove(id, req.session);
  }
}
