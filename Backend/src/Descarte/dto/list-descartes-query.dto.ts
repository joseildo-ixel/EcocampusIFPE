import { IsEnum, IsOptional } from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { DescarteStatus } from '../../common/enums/descarte-status.enum';
import { IsString, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ListDescartesQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ enum: DescarteStatus, example: DescarteStatus.PENDENTE })
  @IsOptional()
  @IsEnum(DescarteStatus)
  status?: DescarteStatus;

  @ApiPropertyOptional({ type: String, example: 'Eletrônico' })
  @IsOptional()
  @IsString()
  tipoResiduo?: string;

  @ApiPropertyOptional({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  usuarioId?: string;

  @ApiPropertyOptional({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440001' })
  @IsOptional()
  @IsUUID()
  coletorId?: string;
}
