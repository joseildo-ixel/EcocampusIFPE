import { BadRequestException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ColetorService } from './coletor.service';
import { Coletor } from './entities/coletor.entity';

describe('ColetorService - regras de capacidade', () => {
  let service: ColetorService;

  const coletor = {
    id: 'coletor-teste',
    localizacao: 'Bloco A',
    capacidadeMaxima: 10,
    volumeAtual: 5,
    ativo: true,
    dataCriacao: new Date(),
  } as Coletor;

  const repository = {
    findOne: vi.fn(),
    save: vi.fn(),
    create: vi.fn(),
    merge: vi.fn(),
  };

  const manager = {
    getRepository: vi.fn().mockReturnValue(repository),
  };

  const dataSource = {
    transaction: vi.fn(),
  };

  const logger = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  };
  beforeEach(() => {
    vi.clearAllMocks();

    dataSource.transaction.mockImplementation(
      async (callback: (manager: unknown) => Promise<unknown>) =>
        callback(manager),
    );

    service = new ColetorService(
      repository as unknown as Repository<Coletor>,
      dataSource as unknown as DataSource,
      logger as unknown as import('nestjs-pino').PinoLogger,
    );
  });

  it('deve rejeitar volume zero', async () => {
    await expect(
      service.atualizarVolume(coletor.id, 0),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('deve rejeitar volume negativo', async () => {
    await expect(
      service.atualizarVolume(coletor.id, -2),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('deve rejeitar atualização que ultrapasse a capacidade', async () => {
    repository.findOne.mockResolvedValue({ ...coletor });

    await expect(
      service.atualizarVolume(coletor.id, 6),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(repository.save).not.toHaveBeenCalled();
  });

  it('deve atualizar o volume quando estiver dentro da capacidade', async () => {
    const coletorAtualizado = {
      ...coletor,
      volumeAtual: 8,
    };

    repository.findOne.mockResolvedValue({ ...coletor });
    repository.save.mockResolvedValue(coletorAtualizado);

    const resultado = await service.atualizarVolume(
      coletor.id,
      3,
    );

    expect(repository.save).toHaveBeenCalled();
    expect(resultado.volumeAtual).toBe(8);
  });

  it('deve impedir capacidade máxima inferior ao volume atual', async () => {
    repository.findOne.mockResolvedValue({ ...coletor });

    await expect(
      service.update(coletor.id, { capacidadeMaxima: 4 }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(repository.save).not.toHaveBeenCalled();
  });
});
