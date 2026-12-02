import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { randomBytes, scrypt } from 'node:crypto';
import * as argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UsuarioRole } from '../common/enums/usuario-role.enum';
import { Usuario } from '../usuario/entities/usuario.entity';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let usuario: Pick<
    Usuario,
    'id' | 'nome' | 'email' | 'senhaHash' | 'role' | 'ativo'
  >;
  let queryBuilder: {
    addSelect: ReturnType<typeof vi.fn>;
    where: ReturnType<typeof vi.fn>;
    getOne: ReturnType<typeof vi.fn>;
  };
  let repository: {
    createQueryBuilder: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    usuario = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      nome: 'Usuário Teste',
      email: 'teste@ecocampusifpe.local',
      senhaHash: '',
      role: UsuarioRole.USUARIO,
      ativo: true,
    };
    queryBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue(usuario),
    };
    repository = {
      createQueryBuilder: vi.fn().mockReturnValue(queryBuilder),
      save: vi.fn().mockImplementation(async (entidade) => entidade),
      findOneBy: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Usuario), useValue: repository },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('autentica e migra hash scrypt legado para Argon2', async () => {
    const senha = 'SenhaSegura123';
    const salt = randomBytes(16).toString('hex');
    const chave = await new Promise<Buffer>((resolve, reject) => {
      scrypt(senha, salt, 64, (error, derivada) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(derivada);
      });
    });
    usuario.senhaHash = `${salt}:${chave.toString('hex')}`;

    const resposta = await service.autenticar(usuario.email, senha);

    expect(resposta).toEqual({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      role: usuario.role,
    });
    expect(usuario.senhaHash).toMatch(/^\$argon2/);
    expect(await argon2.verify(usuario.senhaHash, senha)).toBe(true);
    expect(repository.save).toHaveBeenCalledWith(usuario);
  });

  it('retorna a mesma mensagem para e-mail inexistente e senha incorreta', async () => {
    usuario.senhaHash = await argon2.hash('SenhaSegura123');
    await expect(
      service.autenticar(usuario.email, 'senha-incorreta'),
    ).rejects.toMatchObject({
      status: 401,
      response: { message: 'E-mail ou senha inválidos' },
    });

    queryBuilder.getOne.mockResolvedValueOnce(null);
    await expect(
      service.autenticar('inexistente@ecocampusifpe.local', 'senha'),
    ).rejects.toMatchObject({
      status: 401,
      response: { message: 'E-mail ou senha inválidos' },
    });
  });

  it('rejeita usuário inativo e sessão de usuário inexistente', async () => {
    usuario.senhaHash = await argon2.hash('SenhaSegura123');
    usuario.ativo = false;
    await expect(
      service.autenticar(usuario.email, 'SenhaSegura123'),
    ).rejects.toMatchObject({ status: 401 });

    repository.findOneBy.mockResolvedValueOnce(null);
    await expect(
      service.buscarUsuarioAtivo(usuario.id),
    ).rejects.toMatchObject({ status: 401 });
  });
});
