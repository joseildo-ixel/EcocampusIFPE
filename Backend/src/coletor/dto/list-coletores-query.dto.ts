import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ListColetoresQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ type: String, example: 'Bloco A' })
  @IsOptional()
  @IsString()
  localizacao?: string;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  ativo?: boolean;
}
