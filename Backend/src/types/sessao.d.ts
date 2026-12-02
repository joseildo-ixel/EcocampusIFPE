import { UsuarioRole } from '../common/enums/usuario-role.enum';

declare module 'express-session' {
  interface SessionData {
    usuarioId?: string;
    role?: UsuarioRole;
  }
}
