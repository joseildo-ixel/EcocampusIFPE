import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-query.dto';

export class ColetorResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440001' })
  id: string;

  @ApiProperty({ example: 'Bloco A - IFPE Campus Palmares' })
  localizacao: string;

  @ApiProperty({ type: Number, example: 100 })
  capacidadeMaxima: number;

  @ApiProperty({ type: Number, example: 0 })
  volumeAtual: number;

  @ApiProperty({ type: Boolean, example: true })
  ativo: boolean;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-05T12:22:54.761Z' })
  dataCriacao: Date;
}

export class ColetorPageResponseDto {
  @ApiProperty({ type: () => [ColetorResponseDto] })
  data: ColetorResponseDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta: PageMetaDto;
}
