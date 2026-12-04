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

export class CreateColetorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  localizacao: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  capacidadeMaxima: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  ativo?: boolean;
}