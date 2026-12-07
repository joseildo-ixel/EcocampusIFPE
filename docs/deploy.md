# Implantação

## Arquitetura de produção

- **API:** Render Web Service executando a aplicação NestJS compilada.
- **Banco de dados:** PostgreSQL 16 gerenciado no Neon.
- **Conexão:** a API usa `DATABASE_URL` ou as variáveis de conexão `DB_*`. Em conexões TLS, habilite `DB_SSL`.
- **Sessões:** sessões de usuário são armazenadas no PostgreSQL; configure um `SESSION_SECRET` próprio para produção.

## Variáveis de ambiente

Configure as variáveis no painel do Render. A tabela descreve nomes e finalidade;
não coloque valores de credenciais em documentação ou no repositório.

| Variável | Obrigatoriedade e descrição |
|---|---|
| `DATABASE_URL` | Alternativa às variáveis `DB_*`; URL de conexão do PostgreSQL no Neon. |
| `DB_HOST` | Host do PostgreSQL; necessário quando `DATABASE_URL` não for usada. |
| `DB_PORT` | Porta do PostgreSQL; necessário com `DB_*` e sem `DATABASE_URL`. |
| `DB_USERNAME` | Usuário do PostgreSQL; necessário com `DB_*` e sem `DATABASE_URL`. |
| `DB_PASSWORD` | Senha do PostgreSQL; necessário com `DB_*` e sem `DATABASE_URL`. |
| `DB_NAME` | Nome do banco; necessário com `DB_*` e sem `DATABASE_URL`. |
| `DB_SSL` | Use `true` para habilitar TLS na conexão com o banco, conforme exigido pelo Neon. |
| `SESSION_SECRET` | Obrigatória em produção; segredo aleatório para assinar os cookies de sessão. |
| `CORS_ORIGENS` | Origens autorizadas para chamadas cross-origin, separadas por vírgula quando houver mais de uma. |
| `ADMIN_NOME` | Nome do administrador inicial; necessário somente ao executar `seed:admin`. |
| `ADMIN_EMAIL` | E-mail do administrador inicial; necessário somente ao executar `seed:admin`. |
| `ADMIN_SENHA` | Senha forte do administrador inicial; necessário somente ao executar `seed:admin`. |
| `PORT` | Porta HTTP fornecida pelo Render ao Web Service. |
| `NODE_ENV` | Configure como `production` no ambiente publicado. |

Use o grupo `DB_*` ou `DATABASE_URL` para a conexão, não é necessário preencher
ambos. Restrinja o acesso às credenciais e armazene-as somente no gerenciador
de variáveis/segredos do provedor.

## Build e inicialização

Execute os comandos na pasta `Backend/`.

**Build:**

```bash
npm ci
npm run build
```

**Inicie a aplicação em produção:**

```bash
npm run start:prod
```

Antes do primeiro início, aplique as migrations:

```bash
npm run migration:run
```

Crie o administrador inicial uma única vez, após configurar `ADMIN_NOME`,
`ADMIN_EMAIL` e `ADMIN_SENHA`:

```bash
npm run seed:admin
```

Não execute novamente o seed sem intenção de atualizar os dados e a senha do
administrador existente.

## Validação após publicação

Valide a publicação nos endpoints reais:

- Health Check: [https://ecocampusifpe.onrender.com/api/health](https://ecocampusifpe.onrender.com/api/health)
  deve retornar HTTP 200 quando a API e o banco estiverem disponíveis; HTTP 503
  indica indisponibilidade do banco.
- Swagger UI:
  [https://ecocampusifpe.onrender.com/api/docs](https://ecocampusifpe.onrender.com/api/docs)
  deve abrir a documentação interativa.
- URL base da API:
  [https://ecocampusifpe.onrender.com](https://ecocampusifpe.onrender.com).
