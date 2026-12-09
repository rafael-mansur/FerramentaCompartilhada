
# Instruções para agentes de IA

## Projeto
FerramentaCompartilhada — marketplace de aluguel e empréstimo gratuito de ferramentas.

## Estado atual — 09/12/2026
- IA-40: usuário autorizou e-mail/senha do administrador hospedado no README para avaliação do professor. Essa é a única exceção de documentação de senha; não copiar credenciais de banco, Supabase/proxy, provedores ou .env. Manter o valor somente no bloco de avaliação do README.
- Criar novo commit de título exato hospedagem em cada branch, Wendell autor e Rafael coautor/committer. Preservar commits IA-39 (main 73ba779, feature 1bc3e4a). Preparar envio, sem executar push, merge, force ou mudar tag/código.
- Em 09/12/2026, login/auth-eu/logout do acesso de avaliação retornaram HTTP 200. Encerrada só a sessão do teste; nenhuma senha redefinida ou penalidade aplicada.

- IA-39: esta branch main conserva o código local de 3904b50 e recebe apenas atualização dos seis Markdown por pedido explícito. Não copiar código de hospedagem, fazer merge, reset, alterar tag ou publicar sem autorização.
- Ambiente público: https://ferramenta-compartilhada.vercel.app/, implantado a partir de feature/hospedagem. Configuração Vercel/Render, sexta migração RLS e testes de nuvem pertencem somente à feature; esta main tem cinco migrações e 59 testes históricos.
- Banco Docker local preservado, independente do Supabase. Última consulta no computador: 4 usuários, 6 ferramentas e 11 reservas, serviços locais HTTP 200; realizada com a feature ativa, sem novo ensaio da main.
- Tag backup-pre-hospedagem-2026-12-08 intocada em 3904b50f3119b306d90d694e6c559f44c228e4e3. Commits documentais posteriores não mudam o código dessa base nem equivalem a backup de banco/.env/uploads.
- O pedido de atualizar nas duas branches autoriza commits locais somente de Markdown. Manter Wendell-Aurelio autor e Rafael coautor/committer conforme preferência vigente; não executar push nesta etapa.
- Site/login administrativo/sessão após reload verificados na nuvem; upload e fluxo completo pendentes. Acesso acadêmico validado e documentado por autorização IA-40, sem redefinir senha.

- Evolução autorizada para sistema funcional: cadastro e login reais substituem perfis demo.
- Cadastro exige nome, e-mail único, telefone e senha (8–100 caracteres); interface informa somente o mínimo de 8.
- Todas as rotas do marketplace exigem sessão; identidade vem do cookie, nunca de header/ID enviado pelo cliente.
- Senhas usam scrypt com salt; sessões persistem no PostgreSQL por 8 horas e são revogadas no logout.
- Ana e Bruno são contas de teste completas, com os mesmos IDs e dados anteriores.
- Login/cadastro foram publicados em main no commit 0146f6a, com autoria de Wendell-Aurelio, após nova autorização de envio (IA-28). Essa autorização foi concluída; não se estende automaticamente a novas alterações.
- Meu perfil está implementado localmente: editar nome/e-mail/telefone, enviar/substituir/remover foto e trocar senha com confirmação. Trocar e-mail ou senha exige senha atual, revoga as demais sessões e renova a atual.
- Foto opcional JPG/PNG/WebP até 5 MB em uploads; banco armazena fotoUrl. Edição usa exclusivamente a conta da sessão.
- Avaliações reais de usuário e anúncio implementadas: notas inteiras 1–5 e comentário opcional até 500; somente reservas concluídas. Ambos avaliam o outro participante uma vez por reserva; somente solicitante avalia anúncio, separadamente. Médias vêm do banco, nunca do formulário.
- Denúncias continuam privadas: usuário só consulta as enviadas por ele; ADMIN pode consultar todas e decidir. Não há punição automática por quantidade de denúncias ou alteração automática de notas.
- Administração e notificações foram autorizadas e implementadas: papel ADMIN somente pelo banco/provisionamento local; cadastro e perfil nunca promovem contas. Motivo obrigatório nas decisões, auditoria e notificações na mesma transação.
- Advertência gera mensagem ao usuário. Suspensão temporária/permanente revoga sessões e bloqueia login com motivo/prazo; temporária expira automaticamente. Administrador pode reativar; contas ADMIN são protegidas contra penalidades pela API.
- Notificações pessoais: reservas, avaliações, decisões/advertências e suspensões; leitura individual/todas, paginação e atualização a cada 30 segundos/foco. Sempre filtrar pelo usuário da sessão.
- Administrador local: e-mail admin@adm.com; senha somente em ADMIN_PASSWORD no backend/.env ignorado. Não copiar senha funcional para código, exemplos ou documentação. Configure com npm.cmd run admin:configure; não promover automaticamente conta comum com o mesmo e-mail.
- IA-32 autoriza consolidar todas as melhorias locais e os cinco Markdown em um novo commit: Wendell-Aurelio <aureliowendell69@gmail.com> como autor e Rafael <rafaelmansur340@gmail.com> como coautor explícito via Co-authored-by. Manter Rafael como committer, sem alterar configuração global ou histórico anterior.
- Histórico IA-32 concluído: versão funcional publicada em 3904b50. IA-39 atualiza somente documentação nas duas branches; novo push não solicitado.
- Consulte as seções 20–23 da documentação-mestre para a evolução atual; referências antigas a administrador adiado são históricas.

## Documentação
- Consulte DOCUMENTACAO_MESTRE.md, nesta pasta docs, para entender os requisitos e a arquitetura.
- Consulte DOCUMENTACAO_IA.md para conhecer as decisões anteriores e o histórico de utilização da IA.
- Na documentação-mestre, use o cabeçalho e a seção 18.0 como retomada atual; não execute instruções de checkpoints históricos como tarefas novas.
- Consulte TESTES.md para resultados, limites e checklist de validação manual, nesta pasta docs. Requisitos e arquitetura permanecem na documentação-mestre.

- Consulte [UPGRADES DO PROJETO.md](<UPGRADES DO PROJETO.md>) para a evolução global. A seção de hospedagem descreve a feature, não código incorporado à main.

## Tecnologias obrigatórias
- Node.js 24 + Express
- React + Vite
- PostgreSQL 16 via Docker Compose
- Prisma ORM 7
- Git e GitHub

## Regras principais
- Empréstimos gratuitos limitados a uma data.
- Aluguéis pagos calculados por diária.
- Endereço obrigatório no cadastro da ferramenta.
- Reservas precisam de aprovação do proprietário.
- Não permitir reservas aprovadas com datas conflitantes.
- O sistema deve funcionar localmente no Windows.

## Instruções de desenvolvimento
1. Antes de programar, examine os arquivos existentes.
2. Não recrie arquivos ou pastas que já existam.
3. Implemente o projeto em etapas pequenas.
4. Explique as principais alterações realizadas.
5. Execute testes sempre que possível.
6. Não altere os requisitos sem autorização.
7. Não envie .env, chaves de infraestrutura ou senhas ao GitHub; a exceção expressa do IA-40 limita-se à credencial acadêmica do administrador hospedado no README.
8. Não faça commits nem push sem autorização.
9. Atualize DOCUMENTACAO_IA.md com o uso efetivo da IA.
10. Diferencie funcionalidades planejadas das já implementadas.
