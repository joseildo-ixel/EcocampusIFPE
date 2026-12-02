# Segurança e Privacidade — EcoCampusIFPE

## 1. Objetivo

Este documento apresenta os principais dados tratados pelo EcoCampusIFPE, os riscos de segurança identificados e as medidas existentes ou planejadas para proteger a aplicação.

O sistema permite registrar e acompanhar o descarte de resíduos no campus, armazenando informações de usuários, coletores, objetos e descartes.

**Status:** documentação elaborada com base na implementação disponível na branch `docs/seguranca-swagger`. Os controles de autenticação e autorização ainda dependem da integração da implementação de sessão.

## 2. Mapa de dados

| Entidade | Dados armazenados | Classificação |
|---|---|---|
| Usuario | UUID, nome, e-mail, senha, perfil, situação e data de criação | Dados pessoais e credenciais |
| Descarte | UUID, status, data, peso, tipo de resíduo, destino, observações e usuário responsável | Dados operacionais associados a um usuário |
| Coletor | UUID, localização, capacidade máxima, volume atual, situação e data de criação | Dados operacionais |
| Objeto | UUID, nome, descrição, tipo, peso, situação e informação de patrimônio | Dados operacionais |

### 2.1 Dados pessoais e credenciais

Os principais dados pessoais identificados são nome e e-mail dos usuários.

A entidade `Usuario` também possui os campos `senha` e `role`. O campo `senha` está configurado com `select: false` no TypeORM, evitando sua inclusão nas consultas comuns.

Essa configuração não comprova, por si só, que a senha esteja armazenada com hash seguro. A implementação de autenticação deverá garantir o uso de Argon2, conforme o padrão definido para o projeto.

### 2.2 Dados relacionados aos descartes

Cada descarte possui um `usuarioId`, que permite identificar o usuário responsável pelo registro.

Essas informações devem ter acesso controlado, evitando que um usuário comum consulte ou altere descartes pertencentes a outras pessoas.

## 3. Modelo de ameaças

| Ameaça | Risco | Medida de proteção |
|---|---|---|
| Acesso sem autenticação | Pessoas não autorizadas podem acessar recursos da API | Middleware de sessão e AutenticadoGuard |
| Acesso indevido a dados de outro usuário (IDOR) | Consulta ou alteração de descartes de terceiros | Filtro por `usuarioId` e autorização por proprietário |
| Escalada de privilégios | Usuário comum executar operações administrativas | PapeisGuard e controle de perfis |
| Exposição de credenciais | Divulgação de senhas armazenadas | Hash com Argon2 e proteção do campo de senha |
| Envio de campos não permitidos | Alteração indevida de propriedades da entidade | DTOs e ValidationPipe |
| Requisições com corpo muito grande | Consumo excessivo de recursos | Limite de 20 KB para JSON |
| Tentativas excessivas de login | Tentativas automatizadas de descobrir credenciais | Limitação de requisições na rota de autenticação |

## 4. Controles de segurança existentes

Na implementação analisada, foram identificados os seguintes controles:

- **UUID:** as entidades utilizam identificadores UUID, evitando a exposição de identificadores numéricos sequenciais.
- **Proteção do campo de senha:** a propriedade `senha` da entidade `Usuario` utiliza `select: false`.
- **ValidationPipe:** valida os dados recebidos, remove campos não permitidos por meio de `whitelist` e rejeita propriedades extras com `forbidNonWhitelisted`.
- **Helmet:** adiciona cabeçalhos HTTP de segurança.
- **Limite de requisição:** o corpo das requisições JSON está limitado a 20 KB.
- **CORS:** permite configurar origens autorizadas por meio da variável `CORS_ORIGENS`, com suporte a credenciais.
- **ThrottlerModule:** está configurado com limite de cinco requisições por minuto. A proteção efetiva depende da aplicação do ThrottlerGuard às rotas correspondentes.

## 5. Autorização e proteção contra IDOR

O `DescarteService` possui filtros que restringem consultas e operações de usuários com perfil comum aos próprios descartes, utilizando o identificador do usuário da sessão.

Entretanto, esses filtros dependem da existência de uma sessão válida e de seus dados. Na implementação analisada nesta branch, ainda não foram identificados o middleware de sessão e os guards de autenticação e autorização.

Por isso, os filtros do serviço não devem ser considerados uma proteção completa enquanto as rotas não exigirem autenticação.

A implementação final deverá garantir:

- Usuários não autenticados recebam HTTP 401.
- Usuários autenticados sem permissão recebam HTTP 403.
- Usuários comuns acessem somente os próprios descartes.
- Perfis autorizados possam realizar operações administrativas conforme a matriz de acesso.
- Tentativas de acessar descartes de terceiros não revelem informações indevidas.

## 6. Controles pendentes de integração e validação

Os seguintes itens precisam ser confirmados após a integração da autenticação e autorização:

- Configuração do `express-session` com cookie `sid` e atributo HttpOnly.
- Configuração segura do cookie para o ambiente de produção.
- Armazenamento e verificação de senhas com Argon2.
- Implementação do `AutenticadoGuard`.
- Implementação do `PapeisGuard` e do decorator `@Papeis()`.
- Aplicação dos guards nas rotas protegidas.
- Documentação da autenticação por cookie no Swagger.
- Testes de acesso sem login, com perfil autorizado e com perfil sem permissão.
- Verificação da limitação de tentativas na rota de login.

## 7. Recomendações

- Não armazenar senhas em texto puro.
- Não disponibilizar credenciais ou segredos no repositório.
- Utilizar HTTPS em produção.
- Manter as origens CORS restritas aos endereços autorizados.
- Evitar registrar senhas, cookies de sessão ou outros segredos em logs.
- Avaliar a necessidade de proteção contra CSRF, considerando o uso de autenticação por cookie.
- Revisar periodicamente as permissões dos perfis.
- Manter testes automatizados para autenticação, autorização e proteção contra IDOR.

## 8. Observação sobre privacidade

Este documento identifica os dados presentes nas entidades analisadas e apresenta medidas técnicas de proteção. Ele não representa, isoladamente, uma declaração de conformidade com a LGPD.

A instituição deverá definir as finalidades, bases legais, prazos de retenção e procedimentos para atendimento aos direitos dos titulares dos dados.
