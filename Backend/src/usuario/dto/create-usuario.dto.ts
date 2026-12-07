import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UsuarioRole } from '../../common/enums/usuario-role.enum';

export class CreateUsuarioDto {
  @ApiProperty({ description: 'Nome completo do usuário', example: 'João da Silva' })
  @IsString()
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  nome: string;

  @ApiProperty({ format: 'email', example: 'joao@email.com' })
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  @IsNotEmpty({ message: 'O e-mail é obrigatório' })
  email: string;

  @ApiProperty({ minLength: 6, format: 'password', example: 'SenhaSegura123' })
  @IsString()
  @MinLength(6, { message: 'A senha deve ter no mínimo 6 caracteres' })
  senha: string;

  @ApiPropertyOptional({
    enum: UsuarioRole,
    description: 'Papel atribuído; o cadastro define usuario por padrão.',
    example: UsuarioRole.USUARIO,
  })
  @IsEnum(UsuarioRole)
  @ValidateIf((_, value) => value !== undefined)
  role?: UsuarioRole;

  @ApiPropertyOptional({ type: Boolean, default: true, example: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  ativo?: boolean;
}
