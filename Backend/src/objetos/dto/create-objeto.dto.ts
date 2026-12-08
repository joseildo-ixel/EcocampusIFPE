import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateObjetoDto {
  @ApiProperty({ maxLength: 255, example: 'Notebook' })
  @IsString()
  @IsNotEmpty({ message: 'O nome não pode ser vazio' })
  @MaxLength(255)
  nome: string;
  @ApiPropertyOptional({ type: Boolean, example: false })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  pertencePatrimonio?: boolean;

  @ApiProperty({ example: 'Notebook destinado ao descarte eletrônico' })
  @IsString()
  @IsNotEmpty()
  descricao: string;

  @ApiProperty({ maxLength: 50, example: 'eletrônico' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tipo: string;

  @ApiProperty({ type: Number, minimum: 0.01, maximum: 999.99, example: 2.5 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999.99)
  pesoKg: number;

  @ApiPropertyOptional({ type: Boolean, default: true, example: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  ativo?: boolean;
}