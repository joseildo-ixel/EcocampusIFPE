import { Type } from 'class-transformer';
import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddColetorVolumeDto {
  @ApiProperty({ type: Number, minimum: 0.01, example: 15.5 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  volume: number;
}
