import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { scrypt, timingSafeEqual } from 'node:crypto';
import { Repository } from 'typeorm';
import { Usuario } from '../usuario/entities/usuario.entity';

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  email: string;
  role: Usuario['role'];
}

function verificarScryptLegado(senha: string, senhaHash: string): Promise<boolean> {
  const [salt, chaveHex, ...extra] = senhaHash.split(':');
  if (!salt || extra.length || !/^[\da-f]{128}$/i.test(chaveHex || '')) {
    return Promise.resolve(false);
  }

  const chaveEsperada = Buffer.from(chaveHex, 'hex');
  return new Promise((resolve, reject) => {
    scrypt(senha, salt, chaveEsperada.length, (error, chaveDerivada) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(timingSafeEqual(chaveEsperada, chaveDerivada));
    });
  });
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarios: Repository<Usuario>,
  ) {}

  async autenticar(email: string, senha: string): Promise<UsuarioAutenticado> {
    const usuario = await this.usuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.senhaHash')
      .where('usuario.email = :email', { email })
      .getOne();

    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    let senhaValida: boolean;
    if (usuario.senhaHash.startsWith('$argon2')) {
      senhaValida = await argon2.verify(usuario.senhaHash, senha);
    } else {
      senhaValida = await verificarScryptLegado(senha, usuario.senhaHash);
      if (senhaValida) {
        usuario.senhaHash = await argon2.hash(senha);
        await this.usuarios.save(usuario);
      }
    }

    if (!senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    return this.paraResposta(usuario);
  }

  async buscarUsuarioAtivo(usuarioId: string): Promise<UsuarioAutenticado> {
    const usuario = await this.usuarios.findOneBy({
      id: usuarioId,
      ativo: true,
    });

    if (!usuario) {
      throw new UnauthorizedException('Sessão inválida');
    }

    return this.paraResposta(usuario);
  }

  private paraResposta(usuario: Usuario): UsuarioAutenticado {
    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      role: usuario.role,
    };
  }
}
