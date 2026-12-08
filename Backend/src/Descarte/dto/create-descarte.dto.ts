import { Type } from 'class-transformer';
import {
  IsDateString,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DescarteStatus } from '../../common/enums/descarte-status.enum';
import { CreateDescarteItemDto } from './create-descarte-item.dto';

export class CreateDescarteDto {
  @ApiProperty({ maxLength: 50, example: 'Eletrônico' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tipoResiduo: string;

  @ApiProperty({ type: Number, minimum: 0.01, maximum: 999.99, example: 12.5 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999.99)
  pesoKg: number;

  @ApiPropertyOptional({ enum: DescarteStatus, example: DescarteStatus.PENDENTE })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(DescarteStatus)
  status?: DescarteStatus;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    example: '2026-12-05T12:22:54.761Z',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString()
  dataDescarte?: string;

  @ApiProperty({ maxLength: 100, example: 'Centro de reciclagem' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  destino: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'Equipamentos eletrônicos descartados',
  })
  @IsOptional()
  @IsString()
  observacoes?: string | null;

  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  usuarioId: string;

  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440001' })
  @IsUUID()
  @IsNotEmpty()
  coletorId: string;

  @ApiPropertyOptional({ type: () => [CreateDescarteItemDto] })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDescarteItemDto)
  itens?: CreateDescarteItemDto[];
}
