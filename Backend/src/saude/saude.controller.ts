import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DataSource } from 'typeorm';

@ApiTags('Saúde')
@Controller('api/health')
export class SaudeController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @ApiOperation({ summary: 'Verificar a disponibilidade da API e do banco' })
  @ApiResponse({
    status: 200,
    description: 'API e banco de dados disponíveis.',
    schema: {
      example: {
        status: 'ok',
        banco: 'conectado',
        timestamp: '2026-12-05T12:22:54.761Z',
      },
    },
  })
  @ApiResponse({
    status: 503,
    description: 'Banco de dados indisponível.',
  })
  async verificar(): Promise<{
    status: 'ok';
    banco: 'conectado';
    timestamp: string;
  }> {
    try {
      await this.dataSource.query('SELECT 1');
    } catch (error) {
      throw new ServiceUnavailableException('Banco de dados indisponível', {
        cause: error,
      });
    }

    return {
      status: 'ok',
      banco: 'conectado',
      timestamp: new Date().toISOString(),
    };
  }
}
