import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PinoLogger } from 'nestjs-pino';
import { ObjetosService } from './objetos.service';
import { Objeto } from './entities/objeto.entity';

describe('ObjetosService', () => {
  let service: ObjetosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ObjetosService,
        { provide: getRepositoryToken(Objeto), useValue: {} },
        {
          provide: PinoLogger,
          useValue: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ObjetosService>(ObjetosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
