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
import {
  DescartePageResponseDto,
  DescarteRelatorioResponseDto,
  DescarteResponseDto,
} from './dto/descarte-response.dto';
import { DeleteResponseDto } from '../common/dto/delete-response.dto';

@ApiTags('Descartes')
@Controller('descarte')
export class DescarteController {
  constructor(private readonly descarteService: DescarteService) {}

  @Post()
  @UseGuards(AutenticadoGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Cadastrar um novo descarte' })
  @ApiBody({
    type: CreateDescarteDto,
    examples: {
      descarte: {
        summary: 'Novo descarte',
        value: {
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
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Descarte cadastrado com sucesso.',
    type: DescarteResponseDto,
  })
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
    name: 'status',
    type: String,
    required: false,
    description: 'Filtrar pelo status do descarte',
    enum: ['pendente', 'processado', 'finalizado'],
    example: 'pendente',
  })
  @ApiQuery({
    name: 'tipoResiduo',
    type: String,
    required: false,
    description: 'Filtrar pelo tipo de resíduo',
    example: 'Eletrônico',
  })
  @ApiQuery({
    name: 'usuarioId',
    schema: { type: 'string', format: 'uuid' },
    required: false,
    description: 'UUID do usuário responsável',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiQuery({
    name: 'coletorId',
    schema: { type: 'string', format: 'uuid' },
    required: false,
    description: 'UUID do coletor utilizado',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de descartes retornada com sucesso.',
    type: DescartePageResponseDto,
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
    type: [DescarteRelatorioResponseDto],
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
    type: String,
    format: 'uuid',
    description: 'UUID do descarte',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Descarte encontrado com sucesso.',
    type: DescarteResponseDto,
  })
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
    type: String,
    format: 'uuid',
    description: 'UUID do descarte que será atualizado',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: UpdateDescarteDto,
    examples: {
      descarte: {
        summary: 'Campos atualizados',
        value: {
          tipoResiduo: 'Papel',
          pesoKg: 8.5,
          status: 'processado',
          destino: 'Cooperativa de reciclagem',
          observacoes: 'Material separado para reciclagem',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Descarte atualizado com sucesso.',
    type: DescarteResponseDto,
  })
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
    type: String,
    format: 'uuid',
    description: 'UUID do descarte que será excluído',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Descarte excluído com sucesso.',
    type: DeleteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'UUID inválido.' })
  @ApiResponse({ status: 404, description: 'Descarte não encontrado.' })
  @ApiResponse({ status: 401, description: 'Sessão ausente ou inválida.' })
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: { session?: SessaoUsuario }) {
    return this.descarteService.remove(id, req.session);
  }
}
