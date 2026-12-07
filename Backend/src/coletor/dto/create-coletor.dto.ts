import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsBoolean,
  IsNumber,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateColetorDto {
  @ApiProperty({ maxLength: 255, example: 'Bloco A - IFPE Campus Palmares' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  localizacao: string;

  @ApiProperty({ type: Number, minimum: 0.01, example: 100 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  capacidadeMaxima: number;

  @ApiPropertyOptional({ type: Boolean, default: true, example: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  ativo?: boolean;
}