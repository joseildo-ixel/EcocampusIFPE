import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { UsuarioRole } from '../common/enums/usuario-role.enum';

interface DadosUsuarioSessao {
  usuarioId?: string;
  role?: UsuarioRole;
}

export const UsuarioAtual = createParamDecorator(
  (propriedade: keyof DadosUsuarioSessao | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<Request>();
    const usuario: DadosUsuarioSessao = {
      usuarioId: request.session?.usuarioId,
      role: request.session?.role,
    };
    return propriedade ? usuario[propriedade] : usuario;
  },
);
