import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateDescarteDto } from './create-descarte.dto';

export class UpdateDescarteDto extends PartialType(
  OmitType(CreateDescarteDto, ['usuarioId', 'coletorId', 'itens'] as const),
  { skipNullProperties: false },
) {}