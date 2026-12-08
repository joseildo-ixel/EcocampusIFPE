import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-query.dto';

export class ObjetoResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440002' })
  id: string;

  @ApiProperty({ example: 'Notebook' })
  nome: string;

  @ApiProperty({ example: 'Notebook destinado ao descarte eletrônico' })
  descricao: string;

  @ApiProperty({ example: 'eletrônico' })
  tipo: string;

  @ApiProperty({ type: Number, example: 2.5 })
  pesoKg: number;

  @ApiProperty({ type: Boolean, example: true })
  ativo: boolean;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-05T12:22:54.761Z' })
  dataCriacao: Date;
}

export class ObjetoPageResponseDto {
  @ApiProperty({ type: () => [ObjetoResponseDto] })
  data: ObjetoResponseDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta: PageMetaDto;
}
