import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { UsuarioRole } from '../../common/enums/usuario-role.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ListUsuariosQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ type: String, example: 'João' })
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional({ format: 'email', example: 'joao@email.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ enum: UsuarioRole, example: UsuarioRole.USUARIO })
  @IsOptional()
  @IsEnum(UsuarioRole)
  role?: UsuarioRole;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  ativo?: boolean;
}
