import { Type } from 'class-transformer';
import { IsInt, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDescarteItemDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440002' })
  @IsUUID()
  objetoId: string;

  @ApiProperty({ type: Number, minimum: 1, example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantidade: number;
}
