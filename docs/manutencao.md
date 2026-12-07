# Manutenção operacional

## Backup do PostgreSQL

Execute `pg_dump` em um ambiente seguro com as ferramentas PostgreSQL instaladas
e acesso autorizado ao banco. Disponibilize `DATABASE_URL` de forma segura no
ambiente do operador, sem copiá-la para o terminal compartilhado, logs ou
repositório.

```bash
pg_dump --format=custom --no-owner --file="ecocampus-backup.dump" "$DATABASE_URL"
```

Proteja o arquivo de backup com controle de acesso e criptografia em repouso,
armazene uma cópia fora do provedor do banco e defina retenção conforme a
política operacional. Faça testes periódicos de restauração.

## Restauração

Confirme o banco de destino e a autorização antes de restaurar: `--clean`
remove objetos existentes que serão recriados. Restaure o arquivo em ambiente
controlado, informando a URL do banco de destino de maneira segura:

```bash
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" "ecocampus-backup.dump"
```

Após a restauração, verifique a aplicação, as migrations e os dados essenciais
antes de direcionar tráfego ao banco recuperado.

## Monitoramento externo

Configure no UptimeRobot um monitor HTTP(S) para
[https://ecocampusifpe.onrender.com/api/health](https://ecocampusifpe.onrender.com/api/health).
Considere a API saudável somente quando responder HTTP 200. Configure intervalo
e contatos de alerta de acordo com a disponibilidade desejada e evite incluir
segredos na URL monitorada. A URL base do serviço é
[https://ecocampusifpe.onrender.com](https://ecocampusifpe.onrender.com).

## Runbook de resposta a incidentes

1. **Detectar e registrar:** confirme o alerta, anote horário, endpoint afetado,
   impacto observado e quem está conduzindo a resposta.
2. **Avaliar o alcance:** consulte `/api/health`, o painel de status do Render e
   o Neon; determine se a falha está na API, no banco ou na conectividade.
3. **Conter com segurança:** interrompa operações que possam ampliar o impacto
   e não faça alterações destrutivas sem autorização e avaliação de risco.
4. **Recuperar o serviço:** aplique a correção ou restaure backup conforme a
   causa identificada, preservando evidências e dados necessários.
5. **Validar:** verifique `/api/health`, `/api/docs` e os fluxos essenciais da
   aplicação; confirme a conectividade e a integridade dos dados.
6. **Comunicar e prevenir recorrência:** informe a equipe e partes afetadas,
   documente causa, ações e duração, e registre medidas preventivas.
