import { SetMetadata } from '@nestjs/common';
import { UsuarioRole } from '../common/enums/usuario-role.enum';

export const PAPEIS_KEY = 'papeis';

export const Papeis = (...roles: UsuarioRole[]) =>
  SetMetadata(PAPEIS_KEY, roles);
