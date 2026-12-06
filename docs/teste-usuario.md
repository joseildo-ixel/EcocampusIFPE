# Teste com usuário externo

## Data do teste
06/12/2026

## Participante (usuário externo à equipe)
Dayane (usuária externa à equipe de desenvolvimento, sem experiência técnica prévia com documentação Swagger ou consumo direto de APIs).

## Ambiente testado (Swagger / API em produção)
- **URL Base / Health Check:** `https://ecocampusifpe.onrender.com/api/health`
- **Documentação Interativa:** Swagger UI (`https://ecocampusifpe.onrender.com/api/docs`)
- **Facilitador / Observador:** Joseildo dos Santos

## Cenários executados

### Cadastro
- A participante acessou a rota de criação de usuário (`POST /api/usuarios`) pelo Swagger UI, preencheu os campos no payload JSON de exemplo e conseguiu concluir o cadastro da sua conta com sucesso (`201 Created`).

### Login / sessão
- Com orientação do facilitador para localizar a rota de autenticação (`POST /api/sessao`), a participante tentou realizar o login. Durante as primeiras tentativas, informou e-mail e senha incorretos, recebendo sucessivas respostas de erro da API até corrigir as credenciais e validar o comportamento de autenticação e controle de tentativas.

### Criação e consulta de recursos
- Foi verificada previamente a disponibilidade do sistema e do banco de dados via `GET /api/health` (`{"status":"ok","banco":"conectado"}`), além da navegação pelas rotas expostas no Swagger após o fluxo de cadastro e tentativa de login.

## Resultados observados
- **O que funcionou bem:** O endpoint `/api/health` respondeu imediatamente confirmando a conexão ativa com o banco em produção, e o fluxo de cadastro de usuário (`POST /api/usuarios`) funcionou de forma direta pelo Swagger.
- **Dificuldades encontradas:** Por não ser uma usuária técnica, a participante teve dificuldade inicial para navegar sozinha até a rota de sessão e cometeu erros de digitação no e-mail e na senha dentro do bloco JSON, o que gerou múltiplas respostas de erro antes de acertar as credenciais.

## Feedback e melhorias sugeridas
- **Clareza dos retornos de erro:** A participante achou confusa a exibição técnica das respostas em JSON bruto ("tela preta com letrinhas") retornadas pelo Swagger quando errava o e-mail ou a senha, pois não deixa claro de imediato para um usuário comum o que precisa ser corrigido.
- **Sugestão de melhoria:** Tornar o acesso e a experiência mais simples e amigáveis para o usuário final (por meio de uma interface web/front-end visual com campos de formulário tradicionais e mensagens de erro diretas em português, em vez de depender da interface técnica do Swagger).