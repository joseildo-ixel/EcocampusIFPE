import { ApiProperty } from '@nestjs/swagger';
import { UsuarioRole } from '../../common/enums/usuario-role.enum';
import { PageMetaDto } from '../../common/dto/page-query.dto';

export class UsuarioResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'João da Silva' })
  nome: string;

  @ApiProperty({ format: 'email', example: 'joao@email.com' })
  email: string;

  @ApiProperty({ enum: UsuarioRole, example: UsuarioRole.USUARIO })
  role: UsuarioRole;

  @ApiProperty({ type: Boolean, example: true })
  ativo: boolean;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-05T12:22:54.761Z' })
  dataCriacao: Date;
}

export class UsuarioPageResponseDto {
  @ApiProperty({ type: () => [UsuarioResponseDto] })
  data: UsuarioResponseDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta: PageMetaDto;
}
