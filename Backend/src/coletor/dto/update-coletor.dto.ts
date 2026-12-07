import { PartialType } from '@nestjs/swagger';
import { CreateColetorDto } from './create-coletor.dto';

export class UpdateColetorDto extends PartialType(CreateColetorDto, {
  skipNullProperties: false,
}) {}
