import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UsuarioRole } from '../common/enums/usuario-role.enum';
import { PAPEIS_KEY } from './papeis.decorator';

@Injectable()
export class PapeisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const papeisExigidos = this.reflector.getAllAndOverride<UsuarioRole[]>(
      PAPEIS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!papeisExigidos?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const role = request.session?.role;
    if (!role || !papeisExigidos.includes(role)) {
      throw new ForbiddenException();
    }

    return true;
  }
}
