# Documentação da API — EcoCampusIFPE

## 1. Visão geral

A API do EcoCampusIFPE permite cadastrar e consultar usuários, objetos, coletores e descartes de resíduos.

A documentação interativa está disponível pelo Swagger:

`http://localhost:3000/api/docs`

## 2. Endpoints

### 2.1 Usuários

Base: `/usuarios`

| Método | Rota | Descrição |
|---|---|---|
| POST | `/usuarios` | Cadastrar usuário |
| GET | `/usuarios` | Listar usuários |
| GET | `/usuarios/:id` | Buscar usuário pelo UUID |
| PATCH | `/usuarios/:id` | Atualizar usuário |
| DELETE | `/usuarios/:id` | Excluir usuário |

Filtros: `nome`, `email`, `role` (`admin`, `usuario`, `coletor`) e `ativo` (`true` ou `false`).

### 2.2 Objetos

Base: `/objetos`

| Método | Rota | Descrição |
|---|---|---|
| POST | `/objetos` | Cadastrar objeto |
| GET | `/objetos` | Listar objetos |
| GET | `/objetos/:id` | Buscar objeto pelo UUID |
| PATCH | `/objetos/:id` | Atualizar objeto |
| DELETE | `/objetos/:id` | Excluir objeto |

Filtros: `nome`, `tipo` e `ativo` (`true` ou `false`).

### 2.3 Coletores

Base: `/api/coletor`

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/coletor` | Cadastrar coletor |
| GET | `/api/coletor` | Listar coletores |
| GET | `/api/coletor/:id` | Buscar coletor pelo UUID |
| PATCH | `/api/coletor/:id` | Atualizar coletor |
| DELETE | `/api/coletor/:id` | Excluir coletor |
| POST | `/api/coletor/:id/atualizar` | Adicionar volume ao coletor |
| POST | `/api/coletor/:id/reset` | Zerar o volume atual do coletor |

Filtros: `localizacao` e `ativo` (`true` ou `false`).

### 2.4 Descartes

Base: `/descarte`

| Método | Rota | Descrição |
|---|---|---|
| POST | `/descarte` | Cadastrar descarte |
| GET | `/descarte` | Listar descartes |
| GET | `/descarte/relatorio/completo` | Gerar relatório completo |
| GET | `/descarte/:id` | Buscar descarte pelo UUID |
| PATCH | `/descarte/:id` | Atualizar descarte |
| DELETE | `/descarte/:id` | Excluir descarte |

Filtros: `status` (`pendente`, `processado`, `finalizado`), `tipoResiduo`, `usuarioId` e `coletorId`.

## 3. Paginação

As rotas de listagem utilizam os parâmetros `page` e `limit`.

| Parâmetro | Descrição | Padrão | Validação |
|---|---|---|---|
| `page` | Número da página | 1 | Mínimo 1 |
| `limit` | Quantidade de registros por página | 20 | De 1 a 100 |

Exemplo:

`GET /objetos?page=1&limit=10&tipo=eletronico`

### 3.1 Formato da resposta

As respostas paginadas seguem esta estrutura:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

- `data`: registros retornados.
- `meta.page`: página atual.
- `meta.limit`: quantidade por página.
- `meta.total`: total de registros.
- `meta.totalPages`: quantidade total de páginas.

## 4. Identificadores

Os registros utilizam UUID como identificador.

As rotas que recebem `:id` validam o identificador por meio do `ParseUUIDPipe`. Os filtros `usuarioId` e `coletorId` também possuem validação de UUID.

## 5. Validação dos dados

A aplicação utiliza o `ValidationPipe` global com as seguintes configurações:

- `whitelist`: remove propriedades que não possuem validação nos DTOs.
- `forbidNonWhitelisted`: rejeita requisições com propriedades não permitidas.
- `transform`: transforma os valores recebidos para os tipos definidos nos DTOs.

Os dados de entrada são definidos por DTOs específicos para cadastro, atualização e consulta.

## 6. Códigos HTTP

| Código | Significado | Situação de uso |
|---|---|---|
| 200 | OK | Consulta, atualização ou exclusão realizada com sucesso |
| 201 | Created | Cadastro ou operação cuja resposta esteja definida como 201 |
| 400 | Bad Request | Dados inválidos, parâmetros incorretos ou UUID inválido |
| 404 | Not Found | Registro não encontrado |

As respostas específicas de cada operação podem ser consultadas no Swagger.

## 7. Autenticação e autorização

A configuração do Swagger contém o esquema de autenticação por cookie `sid`.

O padrão definido para o projeto é utilizar sessão com cookie HttpOnly, sem autenticação por JWT.

Entretanto, na implementação analisada na branch `docs/seguranca-swagger`, ainda não foram identificados o middleware de sessão nem os guards de autenticação e autorização aplicados aos controllers.

Por isso, a proteção das rotas e a matriz de permissões ainda precisam ser confirmadas após a integração da autenticação.

### 7.1 Perfis existentes

| Perfil | Identificador |
|---|---|
| Administrador | `admin` |
| Usuário comum | `usuario` |
| Coletor | `coletor` |

### 7.2 Matriz de acesso

A matriz abaixo registra o que deverá ser validado após a integração dos guards. Ela não representa permissões já comprovadas pela implementação atual.

| Recurso | Não autenticado | Usuário | Coletor | Administrador |
|---|---|---|---|---|
| Usuários | Pendente | Pendente | Pendente | Pendente |
| Objetos | Pendente | Pendente | Pendente | Pendente |
| Coletores | Pendente | Pendente | Pendente | Pendente |
| Descartes | Pendente | Pendente | Pendente | Pendente |

Após a integração, os testes deverão comprovar:

- HTTP 401 para requisições sem autenticação em rotas protegidas.
- HTTP 403 para usuários autenticados sem a permissão necessária.
- HTTP 200 para consultas autorizadas.
- Restrição de acesso aos descartes de outros usuários, evitando vulnerabilidades IDOR.

## 8. Evidências de autenticação

As seguintes evidências deverão ser anexadas à Pull Request após a integração da autenticação:

1. Requisição sem login retornando HTTP 401.
2. Requisição com sessão válida e perfil autorizado retornando HTTP 200.
3. Requisição com sessão válida, mas perfil sem permissão, retornando HTTP 403.

**Status:** evidências pendentes de execução e captura.