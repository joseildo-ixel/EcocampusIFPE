import { createApiClient } from '../src/index.js';

const baseUrl =
  process.env.ECOCAMPUS_API_URL ?? 'http://localhost:3000';
const api = createApiClient(baseUrl);

async function executarCenarioPrincipal(): Promise<void> {
  const health = await api.GET('/api/health');
  if (health.error) {
    throw new Error(
      `Falha ao consultar a saúde da API (HTTP ${health.response.status}): ${JSON.stringify(health.error)}`,
    );
  }
  if (!health.data) {
    throw new Error('A API não retornou o estado de saúde.');
  }

  console.log(`API ${health.data.status}; banco ${health.data.banco}.`);

  const objetos = await api.GET('/objetos', {
    params: {
      query: {
        page: 1,
        limit: 10,
      },
    },
  });
  if (objetos.error) {
    throw new Error(
      `Falha ao listar objetos (HTTP ${objetos.response.status}): ${JSON.stringify(objetos.error)}`,
    );
  }
  if (!objetos.data) {
    throw new Error('A API não retornou a lista de objetos.');
  }

  for (const objeto of objetos.data.data) {
    console.log(`${objeto.nome}: ${objeto.pesoKg} kg`);
  }
}

void executarCenarioPrincipal().catch((error: unknown) => {
  console.error('Falha no cenário principal da API:', error);
  process.exitCode = 1;
});
