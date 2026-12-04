import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';

@Injectable()
export class AutenticadoGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    if (!request.session?.usuarioId) {
      throw new UnauthorizedException();
    }
    const usuario = await this.authService.buscarUsuarioAtivo(request.session.usuarioId);
    request.session.role = usuario.role;
    return true;
  }
}
