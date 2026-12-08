# @ecocampusifpe/tipos

Tipos gerados a partir de `Backend/openapi.json` e cliente HTTP baseado em `openapi-fetch`.

## Atualização do contrato e dos tipos

Na pasta `Backend/`, execute:

```sh
npm run contract:gerar
npm run contract:verificar
```

`contract:gerar` escreve a especificação construída pelos controllers reais e pela mesma configuração Swagger usada pelo backend em `openapi.json`; `contract:verificar` apenas compara a especificação gerada com o arquivo versionado e falha se estiver desatualizado. A geração não conecta ao banco de dados.

Na raiz do repositório, gere os tipos e valide o pacote:

```sh
npm ci --prefix pacotes/tipos
npm run types:generate --prefix pacotes/tipos
npm run typecheck --prefix pacotes/tipos
```

## Utilização

```ts
import { createApiClient } from '@ecocampusifpe/tipos';

const api = createApiClient('http://localhost:3000');
const { data, error, response } = await api.GET('/objetos', {
  params: { query: { page: 1, limit: 10 } },
});

if (error) {
  throw new Error(`Falha HTTP ${response.status}`);
}

console.log(data?.data);
```

O cliente envia credenciais de sessão quando suportado pelo ambiente. Consulte `examples/cenario-principal.ts` para um fluxo completo, que pode ser executado com `ECOCAMPUS_API_URL` definido e a API disponível usando `npm run example --prefix pacotes/tipos`.
