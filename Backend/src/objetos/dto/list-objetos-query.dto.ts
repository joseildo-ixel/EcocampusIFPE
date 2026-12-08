import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ListObjetosQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ type: String, example: 'Notebook' })
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional({ type: String, example: 'eletrônico' })
  @IsOptional()
  @IsString()
  tipo?: string;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  ativo?: boolean;
}
