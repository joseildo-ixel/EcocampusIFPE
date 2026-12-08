import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ThrottlerModule } from '@nestjs/throttler';
import { DataSource } from 'typeorm';
import { AppController } from '../app.controller';
import { AppService } from '../app.service';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { ColetorController } from '../coletor/coletor.controller';
import { ColetorService } from '../coletor/coletor.service';
import { DescarteController } from '../Descarte/descarte.controller';
import { DescarteService } from '../Descarte/descarte.service';
import { ObjetosController } from '../objetos/objetos.controller';
import { ObjetosService } from '../objetos/objetos.service';
import { SaudeController } from '../saude/saude.controller';
import { UsuariosController } from '../usuario/usuarios.controller';
import { UsuariosService } from '../usuario/usuarios.service';
import { criarDocumentoOpenApi } from '../configurar-app';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 5 }])],
  controllers: [
    AppController,
    AuthController,
    UsuariosController,
    ObjetosController,
    ColetorController,
    DescarteController,
    SaudeController,
  ],
  providers: [
    { provide: AppService, useValue: {} },
    { provide: AuthService, useValue: {} },
    { provide: UsuariosService, useValue: {} },
    { provide: ObjetosService, useValue: {} },
    { provide: ColetorService, useValue: {} },
    { provide: DescarteService, useValue: {} },
    { provide: DataSource, useValue: {} },
  ],
})
class OpenApiContractModule {}

async function main(): Promise<void> {
  const mode = process.argv[2];
  if (mode !== '--write' && mode !== '--check') {
    throw new Error('Use --write para atualizar ou --check para verificar o contrato.');
  }

  const app = await NestFactory.create<NestExpressApplication>(
    OpenApiContractModule,
    {
      logger: ['error', 'warn'],
      abortOnError: false,
    },
  );

  try {
    const document = criarDocumentoOpenApi(app);
    const generated = `${JSON.stringify(document, null, 2)}\n`;
    const contractPath = resolve(__dirname, '..', '..', 'openapi.json');

    if (mode === '--write') {
      await writeFile(contractPath, generated, 'utf8');
      console.log(`Contrato OpenAPI atualizado: ${contractPath}`);
      return;
    }

    const current = await readFile(contractPath, 'utf8');
    if (current !== generated) {
      const currentLines = current.split('\n');
      const generatedLines = generated.split('\n');
      let firstDifference = 0;
      while (
        firstDifference < currentLines.length &&
        firstDifference < generatedLines.length &&
        currentLines[firstDifference] === generatedLines[firstDifference]
      ) {
        firstDifference += 1;
      }
      const lineNumber = firstDifference + 1;
      console.error(
        `Backend/openapi.json está desatualizado (primeira diferença na linha ${lineNumber}).`,
      );
      console.error(`Versionado: ${currentLines[firstDifference] ?? '<fim do arquivo>'}`);
      console.error(`Gerado:     ${generatedLines[firstDifference] ?? '<fim do arquivo>'}`);
      console.error('Execute "npm run contract:gerar" para atualizar o contrato.');
      process.exitCode = 1;
      return;
    }

    console.log('Backend/openapi.json está sincronizado com a API.');
  } finally {
    await app.close();
  }
}

void main().catch((error: unknown) => {
  console.error('Falha ao gerar/verificar o contrato OpenAPI:', error);
  process.exitCode = 1;
});
