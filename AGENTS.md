# AGENTS.md

## NestJS
This app's version of NestJS may differ from your training data. Consult https://docs.nestjs.com/llms.txt when needed, but always prioritize the project conventions below.

## Este projeto (EcoCampusIFPE)
- **Versões e formato:** NestJS 11, CommonJS, TypeScript (pasta `Backend/`). **Não migre para NestJS 12 nem para ESM.**
- **Banco de dados:** TypeORM + PostgreSQL com UUIDs (`ParseUUIDPipe`). `synchronize` é sempre `false`. Alterou entidade? Gere migração via CLI (`migration:generate`).
- **Validação:** `class-validator` e `class-transformer` com `ValidationPipe` global (`whitelist: true`, `forbidNonWhitelisted: true`). **Não troque por Zod.**
- **Autenticação e Papéis:** Sessão em cookie `HttpOnly` (`express-session`, cookie `sid`) + hash com `argon2`. **Não troque por JWT nem `@nestjs/authentication`.** Papéis em `UsuarioRole`: `admin`, `usuario` e `coletor`.
- **Testes:** Vitest (`vi.fn()`, nunca `jest.fn()`).
- **Antes de concluir qualquer alteração:** Entre em `Backend/` e rode `npm run lint`, `npx tsc --noEmit` e `npm test`.