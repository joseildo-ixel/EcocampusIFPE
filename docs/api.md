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

A API utiliza `express-session` e um cookie chamado `sid`. O cookie possui `HttpOnly` e `SameSite=lax`; em produção o atributo `secure` é habilitado.
Não é utilizada autenticação JWT.

### 7.1 Perfis existentes

| Perfil | Identificador |
|---|---|
| Administrador | `admin` |
| Usuário comum | `usuario` |
| Coletor | `coletor` |

### 7.2 Matriz de acesso

| Recurso | Endpoint | Método | Acesso | Papel autorizado |
|---|---|---|---|---|
| Sessão | `/api/sessao` | POST | Público | Qualquer credencial ativa válida |
| Sessão | `/api/sessao` | GET | Autenticado | `admin`, `usuario`, `coletor` |
| Sessão | `/api/sessao` | DELETE | Sessão opcional | Usuário com sessão válida |
| Usuários | `/usuarios` | POST | Público | Cadastro inicial; sempre criado como `usuario` |
| Usuários | `/usuarios` | GET | Autenticado | `admin` |
| Usuários | `/usuarios/:id` | GET | Autenticado | `admin`; outros perfis somente o próprio UUID |
| Usuários | `/usuarios/:id` | PATCH | Autenticado | `admin`; usuário/coletor somente o próprio cadastro |
| Usuários | `/usuarios/:id` | DELETE | Autenticado | `admin` |
| Objetos | `/objetos` | GET | Público | Todos |
| Objetos | `/objetos/:id` | GET | Público | Todos |
| Objetos | `/objetos` | POST | Autenticado | `admin` |
| Objetos | `/objetos/:id` | PATCH | Autenticado | `admin` |
| Objetos | `/objetos/:id` | DELETE | Autenticado | `admin` |
| Coletores | `/api/coletor` | GET | Público | Todos |
| Coletores | `/api/coletor/:id` | GET | Público | Todos |
| Coletores | `/api/coletor` | POST | Autenticado | `admin`, `coletor` |
| Coletores | `/api/coletor/:id` | PATCH | Autenticado | `admin`, `coletor` |
| Coletores | `/api/coletor/:id/atualizar` | POST | Autenticado | `admin`, `coletor` |
| Coletores | `/api/coletor/:id/reset` | POST | Autenticado | `admin`, `coletor` |
| Coletores | `/api/coletor/:id` | DELETE | Autenticado | `admin` |
| Descartes | `/descarte` | POST | Autenticado | Todos os perfis; `usuario` fica limitado ao próprio UUID |
| Descartes | `/descarte` | GET | Autenticado | `usuario` vê somente seus registros; `coletor` e `admin` podem consultar todos |
| Descartes | `/descarte/relatorio/completo` | GET | Autenticado | `usuario` vê somente seus registros; `coletor` e `admin` podem consultar todos |
| Descartes | `/descarte/:id` | GET | Autenticado | Próprio registro para `usuario`; todos para `coletor` e `admin` |
| Descartes | `/descarte/:id` | PATCH | Autenticado | Próprio registro para `usuario`; todos para `coletor` e `admin` |
| Descartes | `/descarte/:id` | DELETE | Autenticado | Próprio registro para `usuario`; todos para `coletor` e `admin` |

Comportamento esperado:

- requisição sem sessão em rota protegida: `401 Unauthorized`;
- sessão válida sem papel autorizado: `403 Forbidden`;
- usuário comum tentando acessar ou alterar dados de outro usuário: `403` ou resultado vazio/404 conforme o service; não deve revelar o registro;
- usuário comum tentando alterar `role` ou `ativo`: `403 Forbidden`;
- usuário inativo: `401 Unauthorized`.

### 7.3 Login e uso no Swagger

1. Envie `POST /api/sessao` com e-mail e senha válidos.
2. O servidor cria a sessão e define o cookie `sid` com `HttpOnly`.
3. No Swagger, o esquema de cookie `sid` já aparece como autenticação por cookie.
4. Navegadores que chamarem a API devem enviar as credenciais e respeitar CORS com credenciais.
5. `GET /api/sessao` consulta o usuário ativo da sessão.
6. `DELETE /api/sessao` destrói a sessão e remove o cookie.

## 8. Evidências de autenticação

As seguintes evidências deverão ser anexadas à Pull Request após a integração da autenticação:

1. Requisição sem login retornando HTTP 401.
2. Requisição com sessão válida e perfil autorizado retornando HTTP 200.
3. Requisição com sessão válida, mas perfil sem permissão, retornando HTTP 403.

**Status:** os cenários automatizados estão preparados no teste E2E. As capturas visuais em `/api/docs` ainda precisam ser realizadas manualmente.