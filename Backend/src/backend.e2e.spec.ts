import { configurarApp } from './configurar-app';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DataSource } from 'typeorm';
import { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module';
import { Coletor } from './coletor/entities/coletor.entity';
import { Descarte } from './Descarte/entities/descarte.entity';
import { Objeto } from './objetos/entities/objeto.entity';
import { Usuario } from './usuario/entities/usuario.entity';
import * as argon2 from 'argon2';
import { UsuarioRole } from './common/enums/usuario-role.enum';

describe('EcoCampus API (PostgreSQL)', () => {
  let app: NestExpressApplication;
  let baseUrl: string;
  const ids: {
    usuario?: string;
    coletor?: string;
    objeto?: string;
    descarte?: string;
    activeDisposal?: string;
    archiveCollector?: string;
    archiveDisposal?: string;
    admin?: string;
  } = {};
  let adminCookie = '';

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  async function request<T>(
    path: string,
    method = 'GET',
    body?: unknown,
    cookie = adminCookie,
  ): Promise<{ status: number; body: T }> {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body ? { 'content-type': 'application/json' } : {}),
        ...(cookie ? { cookie } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    return {
      status: response.status,
      body: (await response.json()) as T,
    };
  }

  beforeAll(async () => {
    app = await NestFactory.create<NestExpressApplication>(AppModule, {
      logger: false,
      abortOnError: false,
    });
    configurarApp(app);

   await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;

    const dataSource = app.get(DataSource);
    const admin = await dataSource.getRepository(Usuario).save(
      dataSource.getRepository(Usuario).create({
        nome: 'Administrador teste',
        email: `admin-${suffix}@example.test`,
        senhaHash: await argon2.hash('SenhaAdmin123'),
        role: UsuarioRole.ADMIN,
        ativo: true,
      }),
    );
    ids.admin = admin.id;
    const login = await fetch(`${baseUrl}/api/sessao`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: admin.email,
        senha: 'SenhaAdmin123',
      }),
    });
    const setCookie = login.headers.get('set-cookie');
    if (setCookie) {
      adminCookie = setCookie.split(';')[0];
    }
  }, 30000);

  afterAll(async () => {
    if (app) {
      const dataSource = app.get(DataSource);

    // Primeiro, remover todos os descartes vinculados ao usuário.
      if (ids.descarte) {
        await dataSource.getRepository(Descarte).delete(ids.descarte);
      }

      if (ids.activeDisposal) {
        await dataSource.getRepository(Descarte).delete(ids.activeDisposal);
      }

      if (ids.archiveDisposal) {
        await dataSource.getRepository(Descarte).delete(ids.archiveDisposal);
      }

    // Depois, remover os registros independentes.
      if (ids.usuario) {
        await dataSource.getRepository(Usuario).delete(ids.usuario);
      }
      if (ids.admin) {
        await dataSource.getRepository(Usuario).delete(ids.admin);
      }

      if (ids.coletor) {
        await dataSource.getRepository(Coletor).delete(ids.coletor);
      }

      if (ids.archiveCollector) {
        await dataSource.getRepository(Coletor).delete(ids.archiveCollector);
      }

      if (ids.objeto) {
        await dataSource.getRepository(Objeto).delete(ids.objeto);
      }

      await app.close();
    }
  });

  it('expõe health check público e documentado', async () => {
    const health = await request<{
      status: string;
      banco: string;
      timestamp: string;
    }>('/api/health', 'GET', undefined, '');

    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({
      status: 'ok',
      banco: 'conectado',
    });
    expect(Number.isNaN(Date.parse(health.body.timestamp))).toBe(false);

    const swagger = await fetch(`${baseUrl}/api/docs-json`);
    const document = (await swagger.json()) as {
      paths: Record<string, unknown>;
    };
    expect(document.paths).toHaveProperty('/api/health');
  });


  it('valida criação e segurança dos usuários', async () => {
    const invalidUser = await request('/usuarios', 'POST', {
      nome: '',
      email: 'invalido',
      senha: '123',
      role: 'desconhecido',
    });
    expect(invalidUser.status).toBe(400);

    const createdUser = await request<{ id: string; senha?: string }>(
      '/usuarios',
      'POST',
      {
        nome: 'Teste integração',
        email: `integracao-${suffix}@example.test`,
        senha: 'SenhaSegura123',
        role: 'usuario',
      },
    );
    expect(createdUser.status).toBe(201);
    expect(createdUser.body.id).toBeTruthy();
    expect(createdUser.body).not.toHaveProperty('senha');
    ids.usuario = createdUser.body.id;
    const storedPassword = await app
      .get(DataSource)
      .query('SELECT "senha" FROM "usuarios" WHERE "id" = $1', [ids.usuario]);
    expect(storedPassword[0].senha).not.toBe('SenhaSegura123');

    const userList = await request<{
      data: Array<{ id: string }>;
      meta: { total: number; page: number };
    }>(
      `/usuarios?email=${encodeURIComponent(
        `integracao-${suffix}@example.test`,
      )}&page=1&limit=1`,
    );
    expect(userList.status).toBe(200);
    expect(userList.body.data.map(({ id }) => id)).toContain(ids.usuario);
    expect(userList.body.meta.page).toBe(1);

    const duplicateUser = await request('/usuarios', 'POST', {
      nome: 'Duplicado',
      email: `integracao-${suffix}@example.test`,
      senha: 'SenhaSegura123',
      role: 'usuario',
    });
    expect(duplicateUser.status).toBe(409);

  }, 15000);

  it('cria e lista coletores', async () => {
    const createdCollector = await request<{ id: string }>(
      '/api/coletor',
      'POST',
      { localizacao: 'Bloco A', capacidadeMaxima: 10 },
    );
    expect(createdCollector.status).toBe(201);
    ids.coletor = createdCollector.body.id;

    const collectorList = await request<{
      data: Array<{ id: string; volumeAtual: number }>;
    }>('/api/coletor?localizacao=Bloco');
    expect(collectorList.body.data.map(({ id }) => id)).toContain(ids.coletor);

  }, 15000);

  it('impede descarte em coletor inativo', async () => {
    const inactiveCollector = await request<{ id: string }>(
      '/api/coletor',
      'POST',
      {
        localizacao: 'Coletor inativo - teste',
        capacidadeMaxima: 10,
        ativo: false,
      },
    );
    expect(inactiveCollector.status).toBe(201);

    const disposalWithInactiveCollector = await request(
      '/descarte',
      'POST',
      {
        tipoResiduo: 'eletrônico',
        pesoKg: 1,
        destino: 'Triagem',
        usuarioId: ids.usuario,
        coletorId: inactiveCollector.body.id,
      },
    );
    expect(disposalWithInactiveCollector.status).toBe(400);

    expect(
      (await request<{ volumeAtual: number }>(
        `/api/coletor/${inactiveCollector.body.id}`,
      )).body.volumeAtual,
    ).toBe(0);

    expect(
      (await request(
        `/api/coletor/${inactiveCollector.body.id}`,
        'DELETE',
      )).status,
    ).toBe(200);
  }, 15000);

  it('cria objeto', async () => {
    const createdObject = await request<{ id: string }>(
      '/objetos',
      'POST',
      {
        nome: 'Placa eletrônica',
        descricao: 'Componente para reuso',
        tipo: 'eletrônico',
        pesoKg: 1.25,
      },
    );
    expect(createdObject.status).toBe(201);
    ids.objeto = createdObject.body.id;

  }, 15000);

  it('valida objeto inativo e rejeita descarte', async () => {
    const inactiveObject = await request<{ id: string }>(
      '/objetos',
      'POST',
      {
        nome: 'Componente inativo - teste',
        descricao: 'Objeto usado para testar validação',
        tipo: 'eletrônico',
        pesoKg: 1,
        ativo: false,
      },
    );
    expect(inactiveObject.status).toBe(201);

    const disposalWithInactiveObject = await request(
      '/descarte',
      'POST',
      {
        tipoResiduo: 'eletrônico',
        pesoKg: 1,
        destino: 'Triagem',
        usuarioId: ids.usuario,
        coletorId: ids.coletor,
        itens: [{ objetoId: inactiveObject.body.id, quantidade: 1 }],
      },
    );
    expect(disposalWithInactiveObject.status).toBe(400);

    const collectorAfterInactiveObject = await request<{
      volumeAtual: number;
    }>(`/api/coletor/${ids.coletor}`);

    expect(collectorAfterInactiveObject.body.volumeAtual).toBe(0);
  }, 15000);

  it('valida objetos, paginação e usuário inexistente', async () => {
    const objectList = await request<{
      data: Array<{ id: string; pesoKg: number }>;
    }>('/objetos?tipo=eletrônico&ativo=true&limit=1');
    expect(objectList.body.data.map(({ id }) => id)).toContain(ids.objeto);
    expect(objectList.body.data[0].pesoKg).toBe(1.25);

    const invalidPage = await request('/objetos?page=0');
    expect(invalidPage.status).toBe(400);

    const missingUserDisposal = await request('/descarte', 'POST', {
      tipoResiduo: 'eletrônico',
      pesoKg: 1,
      destino: 'Triagem',
      usuarioId: '00000000-0000-4000-8000-000000000000',
      coletorId: ids.coletor,
    });
    expect(missingUserDisposal.status).toBe(404);

  }, 15000);

  it('impede itens duplicados no descarte', async () => {
    const disposalWithDuplicateObjects = await request(
      '/descarte',
      'POST',
      {
        tipoResiduo: 'eletrônico',
        pesoKg: 2,
        destino: 'Triagem',
        usuarioId: ids.usuario,
        coletorId: ids.coletor,
        itens: [
          { objetoId: ids.objeto, quantidade: 1 },
          { objetoId: ids.objeto, quantidade: 1 },
        ],
      },
    );
    expect(disposalWithDuplicateObjects.status).toBe(400);

    const collectorAfterDuplicateObjects = await request<{
      volumeAtual: number;
    }>(`/api/coletor/${ids.coletor}`);

    expect(collectorAfterDuplicateObjects.body.volumeAtual).toBe(0);

  }, 15000);

  it('cria descarte e atualiza volume do coletor', async () => {
    const createdDisposal = await request<{
      id: string;
      itens: Array<{ objetoId: string; quantidade: number }>;
      pesoKg: number;
    }>('/descarte', 'POST', {
      tipoResiduo: 'eletrônico',
      pesoKg: 2,
      destino: 'Triagem',
      usuarioId: ids.usuario,
      coletorId: ids.coletor,
      itens: [{ objetoId: ids.objeto, quantidade: 2 }],
    });
    expect(createdDisposal.status).toBe(201);
    expect(createdDisposal.body.itens).toEqual([
      expect.objectContaining({
        objetoId: ids.objeto,
        quantidade: 2,
      }),
    ]);
    ids.descarte = createdDisposal.body.id;

    const collectorAfterDisposal = await request<{
      volumeAtual: number;
    }>(`/api/coletor/${ids.coletor}`);
    expect(collectorAfterDisposal.body.volumeAtual).toBe(2);

    const disposalList = await request<{
      data: Array<{ id: string }>;
      meta: { total: number };
    }>(`/descarte?status=pendente&coletorId=${ids.coletor}&page=1&limit=10`);
    expect(disposalList.body.data.map(({ id }) => id)).toContain(ids.descarte);
    expect(disposalList.body.meta.total).toBeGreaterThanOrEqual(1);

  }, 15000);

  it('atualiza usuário, objeto e coletor', async () => {
    const updatedUser = await request<{ nome: string }>(
      `/usuarios/${ids.usuario}`,
      'PATCH',
      { nome: 'Usuário atualizado' },
    );
    expect(updatedUser.status).toBe(200);
    expect(updatedUser.body.nome).toBe('Usuário atualizado');

    const updatedObject = await request<{ tipo: string }>(
      `/objetos/${ids.objeto}`,
      'PATCH',
      { tipo: 'reutilizável' },
    );
    expect(updatedObject.status).toBe(200);
    expect(updatedObject.body.tipo).toBe('reutilizável');

    const updatedCollector = await request<{ localizacao: string }>(
      `/api/coletor/${ids.coletor}`,
      'PATCH',
      { localizacao: 'Bloco B' },
    );
    expect(updatedCollector.status).toBe(200);
    expect(updatedCollector.body.localizacao).toBe('Bloco B');

  }, 15000);

  it('valida limites de capacidade e peso', async () => {
    const capacityTooSmall = await request(
      `/api/coletor/${ids.coletor}`,
      'PATCH',
      { capacidadeMaxima: 1 },
    );
    expect(capacityTooSmall.status).toBe(400);

    const capacityExceeded = await request(
      `/api/coletor/${ids.coletor}/atualizar`,
      'POST',
      { volume: 9 },
    );
    expect(capacityExceeded.status).toBe(400);

    const disposalWeightExceeded = await request(
      `/descarte/${ids.descarte}`,
      'PATCH',
      { pesoKg: 11 },
    );
    expect(disposalWeightExceeded.status).toBe(400);

    const disposalAfterRejectedUpdate = await request<{
      pesoKg: number;
    }>(`/descarte/${ids.descarte}`);

    expect(disposalAfterRejectedUpdate.body.pesoKg).toBe(2);

    const collectorAfterRejectedUpdate = await request<{
      volumeAtual: number;
    }>(`/api/coletor/${ids.coletor}`);

    expect(collectorAfterRejectedUpdate.body.volumeAtual).toBe(2);

  }, 15000);

  it('atualiza descarte e cria descarte ativo', async () => {
    const updatedDisposal = await request<{ status: string; pesoKg: number }>(
      `/descarte/${ids.descarte}`,
      'PATCH',
      { status: 'processado', pesoKg: 3 },
    );
    expect(updatedDisposal.status).toBe(200);
    expect(updatedDisposal.body.status).toBe('processado');
    expect(updatedDisposal.body.pesoKg).toBe(3);

    const activeDisposal = await request<{ id: string }>(
      '/descarte',
      'POST',
      {
        tipoResiduo: 'eletrônico',
        pesoKg: 1,
        destino: 'Triagem',
        usuarioId: ids.usuario,
        coletorId: ids.coletor,
      },
    );
    expect(activeDisposal.status).toBe(201);
    ids.activeDisposal = activeDisposal.body.id;
  }, 15000);

  it('remove descarte e atualiza volume', async () => {
    const collectorBeforeActiveDisposalDelete = await request<{
      volumeAtual: number;
    }>(`/api/coletor/${ids.coletor}`);

    expect(collectorBeforeActiveDisposalDelete.body.volumeAtual).toBe(4);

    const deletedActiveDisposal = await request(
      `/descarte/${ids.activeDisposal}`,
      'DELETE',
    );
    expect(deletedActiveDisposal.status).toBe(200);

    const collectorAfterActiveDisposalDelete = await request<{
      volumeAtual: number;
    }>(`/api/coletor/${ids.coletor}`);

    expect(collectorAfterActiveDisposalDelete.body.volumeAtual).toBe(3);
  }, 15000);

  it('impede exclusão de objeto e usuário com histórico', async () => {
    const objectInUse = await request(`/objetos/${ids.objeto}`, 'DELETE');
    expect(objectInUse.status).toBe(409);

    const userWithHistory = await request(
      `/usuarios/${ids.usuario}`,
      'DELETE',
    );
    expect(userWithHistory.status).toBe(409);

  }, 15000);

  it('reseta coletor e finaliza descarte', async () => {
    const resetCollector = await request<{ volumeAtual: number }>(
      `/api/coletor/${ids.coletor}/reset`,
      'POST',
    );
    expect(resetCollector.status).toBe(200);
    expect(resetCollector.body.volumeAtual).toBe(0);
    const finalizedDisposal = await request<{ status: string }>(
      `/descarte/${ids.descarte}`,
    );
    expect(finalizedDisposal.body.status).toBe('finalizado');

    expect(
      (await request(`/descarte/${ids.descarte}`, 'DELETE')).status,
    ).toBe(200);
    ids.descarte = undefined;
  }, 15000);

  it('cria coletor de arquivo', async () => {
    const archiveCollector = await request<{ id: string }>(
      '/api/coletor',
      'POST',
      { localizacao: 'Depósito de teste', capacidadeMaxima: 5 },
    );
    expect(archiveCollector.status).toBe(201);
    ids.archiveCollector = archiveCollector.body.id;
  }, 15000);

  it('cria descarte para testar exclusão de coletor', async () => {
    const archiveDisposal = await request<{ id: string }>(
      '/descarte',
      'POST',
      {
        tipoResiduo: 'eletrônico',
        pesoKg: 1,
        destino: 'Arquivo',
        usuarioId: ids.usuario,
        coletorId: ids.archiveCollector,
      },
    );
    expect(archiveDisposal.status).toBe(201);
    ids.archiveDisposal = archiveDisposal.body.id;
  }, 15000);

  it('preserva descarte ao excluir coletor', async () => {
    expect(
      (await request(`/api/coletor/${ids.archiveCollector}`, 'DELETE')).status,
    ).toBe(200);
    ids.archiveCollector = undefined;
    const preservedDisposal = await request<{ coletorId: string | null }>(
      `/descarte/${ids.archiveDisposal}`,
    );
    expect(preservedDisposal.body.coletorId).toBeNull();
    expect(
      (await request(`/descarte/${ids.archiveDisposal}`, 'DELETE')).status,
    ).toBe(200);
    ids.archiveDisposal = undefined;
  }, 15000);

  it('valida sessão e autorização 401, 200 e 403', async () => {
    const semSessao = await request('/usuarios', 'GET', undefined, '');
    expect(semSessao.status).toBe(401);

    const sessaoAdmin = await request<{ role: string }>('/api/sessao');
    expect(sessaoAdmin.status).toBe(200);
    expect(sessaoAdmin.body.role).toBe('admin');

    const loginComum = await fetch(`${baseUrl}/api/sessao`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: `integracao-${suffix}@example.test`,
        senha: 'SenhaSegura123',
      }),
    });
    expect(loginComum.status).toBe(200);
    const setCookie = loginComum.headers.get('set-cookie');
    const cookieComum = setCookie ? setCookie.split(';')[0] : '';

    const semPermissao = await request(
      '/objetos',
      'POST',
      {
        nome: 'Objeto proibido ao usuário comum',
        descricao: 'Teste 403',
        tipo: 'eletrônico',
        pesoKg: 1,
      },
      cookieComum,
    );
    expect(semPermissao.status).toBe(403);

    const loginInvalido = await fetch(`${baseUrl}/api/sessao`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: `integracao-${suffix}@example.test`,
        senha: 'SenhaIncorreta',
      }),
    });
    expect(loginInvalido.status).toBe(401);

    const logout = await fetch(`${baseUrl}/api/sessao`, {
      method: 'DELETE',
      headers: { cookie: cookieComum },
    });
    expect(logout.status).toBe(204);
    const sessaoAposLogout = await request('/api/sessao', 'GET', undefined, cookieComum);
    expect(sessaoAposLogout.status).toBe(401);
  }, 15000);

  it('remove registros de teste', async () => {
    expect(
      (await request(`/objetos/${ids.objeto}`, 'DELETE')).status,
    ).toBe(200);
    ids.objeto = undefined;
    expect(
      (await request(`/api/coletor/${ids.coletor}`, 'DELETE')).status,
    ).toBe(200);
    ids.coletor = undefined;
    expect(
      (await request(`/usuarios/${ids.usuario}`, 'DELETE')).status,
    ).toBe(200);
    ids.usuario = undefined;
  }, 15000);
});
