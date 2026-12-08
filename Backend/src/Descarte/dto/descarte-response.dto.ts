import { DescarteStatus } from '../../common/enums/descarte-status.enum';
import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-query.dto';
import { UsuarioRole } from '../../common/enums/usuario-role.enum';

export class DescarteResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440003' })
  id: string;

  @ApiProperty({ enum: DescarteStatus, example: DescarteStatus.PENDENTE })
  status: DescarteStatus;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-05T12:22:54.761Z' })
  dataDescarte: Date;

  @ApiProperty({ type: Number, example: 12.5 })
  pesoKg: number;

  @ApiProperty({ example: 'Eletrônico' })
  tipoResiduo: string;

  @ApiProperty({ example: 'Centro de reciclagem' })
  destino: string;

  @ApiProperty({ type: String, nullable: true, example: null })
  observacoes: string | null;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-05T12:22:54.761Z' })
  dataCriacao: Date;

  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  usuarioId: string;

  @ApiProperty({ format: 'uuid', nullable: true, example: '550e8400-e29b-41d4-a716-446655440001' })
  coletorId: string | null;

  @ApiProperty({ type: () => [DescarteItemResponseDto] })
  itens: DescarteItemResponseDto[];
}

export class DescarteItemObjetoResponseDto {
  @ApiProperty({ example: 'Notebook' })
  nome: string;

  @ApiProperty({ example: 'eletrônico' })
  tipo: string;

  @ApiProperty({ type: Number, example: 2.5 })
  pesoKg: number;
}

export class DescarteItemResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440004' })
  id: string;

  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440002' })
  objetoId: string;

  @ApiProperty({ type: Number, example: 2 })
  quantidade: number;

  @ApiProperty({ type: () => DescarteItemObjetoResponseDto })
  objeto: DescarteItemObjetoResponseDto;
}

export class DescartePageResponseDto {
  @ApiProperty({ type: () => [DescarteResponseDto] })
  data: DescarteResponseDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta: PageMetaDto;
}

export class DescarteRelatorioUsuarioDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  nome: string;

  @ApiProperty({ format: 'email' })
  email: string;

  @ApiProperty({ enum: UsuarioRole })
  role: UsuarioRole;

  @ApiProperty({ type: Boolean })
  ativo: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  dataCriacao: Date;
}

export class DescarteRelatorioColetorDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  localizacao: string;

  @ApiProperty({ type: Number })
  capacidadeMaxima: number;

  @ApiProperty({ type: Number })
  volumeAtual: number;

  @ApiProperty({ type: Boolean })
  ativo: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  dataCriacao: Date;
}

export class DescarteRelatorioObjetoDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  nome: string;

  @ApiProperty()
  descricao: string;

  @ApiProperty()
  tipo: string;

  @ApiProperty({ type: Number })
  pesoKg: number;

  @ApiProperty({ type: Boolean })
  ativo: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  dataCriacao: Date;

  @ApiProperty({ type: Boolean })
  pertencePatrimonio: boolean;
}

export class DescarteRelatorioItemDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  descarteId: string;

  @ApiProperty({ format: 'uuid' })
  objetoId: string;

  @ApiProperty({ type: Number })
  quantidade: number;

  @ApiProperty({ type: String, format: 'date-time' })
  dataCriacao: Date;

  @ApiProperty({ type: () => DescarteRelatorioObjetoDto })
  objeto: DescarteRelatorioObjetoDto;
}

export class DescarteRelatorioResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: DescarteStatus })
  status: DescarteStatus;

  @ApiProperty({ type: String, format: 'date-time' })
  dataDescarte: Date;

  @ApiProperty({ type: Number })
  pesoKg: number;

  @ApiProperty()
  tipoResiduo: string;

  @ApiProperty()
  destino: string;

  @ApiProperty({ type: String, nullable: true })
  observacoes: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  dataCriacao: Date;

  @ApiProperty({ format: 'uuid' })
  usuarioId: string;

  @ApiProperty({ type: () => DescarteRelatorioUsuarioDto })
  usuario: DescarteRelatorioUsuarioDto;

  @ApiProperty({ format: 'uuid', nullable: true })
  coletorId: string | null;

  @ApiProperty({ type: () => DescarteRelatorioColetorDto, nullable: true })
  coletor: DescarteRelatorioColetorDto | null;

  @ApiProperty({ type: () => [DescarteRelatorioItemDto] })
  itens: DescarteRelatorioItemDto[];
}
