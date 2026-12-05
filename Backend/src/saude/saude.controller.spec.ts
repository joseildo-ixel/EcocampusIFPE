import { Test } from '@nestjs/testing';
import { ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SaudeController } from './saude.controller';

describe('SaudeController', () => {
  const dataSource = {
    query: vi.fn(),
  };
  let controller: SaudeController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [SaudeController],
      providers: [{ provide: DataSource, useValue: dataSource }],
    }).compile();

    controller = module.get(SaudeController);
  });

  it('executa SELECT 1 e retorna o estado saudável', async () => {
    dataSource.query.mockResolvedValue([{ '?column?': 1 }]);

    await expect(controller.verificar()).resolves.toMatchObject({
      status: 'ok',
      banco: 'conectado',
      timestamp: expect.any(String),
    });
    expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('retorna 503 quando a consulta do banco falha', async () => {
    dataSource.query.mockRejectedValue(new Error('database unavailable'));

    const error = await controller
      .verificar()
      .then(() => null, (caught: unknown) => caught);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    if (error instanceof ServiceUnavailableException) {
      expect(error.getStatus()).toBe(503);
    }
  });
});
