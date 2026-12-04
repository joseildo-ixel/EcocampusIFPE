import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateDescarteDto } from './create-descarte.dto';

export class UpdateDescarteDto extends PartialType(
  OmitType(CreateDescarteDto, ['usuarioId', 'coletorId', 'itens'] as const),
  { skipNullProperties: false },
) {}