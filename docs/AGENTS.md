
# Instruções para agentes de IA

## Projeto
FerramentaCompartilhada — marketplace de aluguel e empréstimo gratuito de ferramentas.

## Estado atual — 09/12/2026
- IA-40: usuário autorizou publicar no README o e-mail e a senha da conta administrativa hospedada para avaliação do professor, como exceção específica às regras anteriores de documentação. Manter o valor somente no bloco de acesso do README; não copiar senhas de banco, chaves Supabase/proxy ou .env para os documentos. Não redefinir a conta nesta etapa.
- Preparar nas duas branches um novo commit com título exato hospedagem, Wendell autor e Rafael coautor/committer. Commits documentais IA-39 já existem (main 73ba779, feature 1bc3e4a); preservá-los. Pedido atual prepara o envio e não autoriza executar push ou merge.
- Teste HTTP do acesso de avaliação em 09/12/2026: login, auth/eu e logout HTTP 200. Encerrada somente a sessão criada pelo teste; nenhuma decisão administrativa ou alteração de dados executada.
- IA-38: existem ambientes local e hospedado independentes. Site público https://ferramenta-compartilhada.vercel.app/; Vercel Ready em 7db2859 e API Render Live em b61be32, conforme última verificação. Login administrativo, sessão após reload, lista administrativa e notificações vazias observados. Upload interrompido no seletor de arquivos; não declarar envio/remoção/persistência de imagens aprovados.
- Banco Docker local saudável, 4 usuários/6 ferramentas/11 reservas; API 3000 e frontend 5173 responderam HTTP 200. Conferência na feature/hospedagem ativa, sem testar novamente a main. Banco Supabase novo, sem importar/resetar dados locais; não presumir contagem atual da nuvem a partir do provisionamento inicial.
- IA-39: usuário pediu atualizar os Markdown nas duas branches. Autorizado registrar um commit somente documental em feature/hospedagem e outro em main, mantendo Wendell autor/Rafael coautor e committer. Exceção limitada à documentação: não levar código de nuvem para main, fazer merge, alterar tag ou executar push. Manter documentação em docs; não criar README concorrente na raiz.
- IA-37: API efetivamente online em https://ferramentacompartilhada-api.onrender.com; health/db respondeu status ok/banco PostgreSQL. Seis migrações aplicadas no Supabase, sem seed/importação. Runtime usa DATABASE_SSL_CA com certificado oficial Supabase Root 2021; não desabilitar validação TLS.
- Vercel: produção acompanha feature/hospedagem. Falha inicial de schema no b61be32 foi corrigida no 7db2859: args '$API_PROXY_SECRET' e env ['API_PROXY_SECRET'], resolvidos pela plataforma; não serializar o segredo no config. Não pedir novamente credenciais/permissões já autorizadas no IA-37. Acesso administrativo de avaliação validado e documentado por pedido IA-40; nenhuma senha foi redefinida.
- Hospedagem autorizada no IA-34. Código de nuvem exclusivamente em feature/hospedagem; conferir status/branch antes de editar. Tag backup-pre-hospedagem-2026-12-08 permanece no 3904b50f3119b306d90d694e6c559f44c228e4e3. Main mantém esse código, mas documentação avança no IA-39 por pedido explícito do usuário. Não interpretar isso como autorização de merge ou mudança funcional na main.
- IA-35 autoriza prosseguir para implantação, incluindo registrar/publicar as adaptações já revisadas exclusivamente em feature/hospedagem, com Wendell como autor e Rafael como coautor. Conferir o resultado efetivo no Git antes de novos envios. Não usar reset/clean nem merge na main para trocar de contexto.
- Vercel hospeda frontend com proxy autenticado para Render; Supabase fornece PostgreSQL e Storage. Serviços externos provisionados; distinguir os cenários efetivamente verificados dos testes completos ainda pendentes.
- Produção exige APP_ORIGIN HTTPS exata, API_PROXY_SECRET igual nos dois serviços e storage persistente. Segredos nunca usam prefixo VITE_; não desligar Secure/HttpOnly/Strict, TLS ou checagem de origem para contornar erros de configuração.
- IA-36 (histórico): usuário autenticou os provedores e criou projeto Supabase qvibokxntsfbldadvpjk (us-east-1). Bucket imagens criado: leitura pública, JPG/PNG/WebP, 5 MB, escrita pela API. Provisionamento posterior registrado no IA-37.
- Preferir SUPABASE_SECRET_KEY (sb_secret) somente no backend, em header apikey; não enviar essa chave como Bearer/JWT. SUPABASE_SERVICE_ROLE_KEY permanece como fallback para instalações anteriores. Não revelar valores em capturas/logs/documentação ou enviá-los à Vercel.
- Migration de RLS protege as dez tabelas contra acesso público via Data API; Prisma deve usar o proprietário das tabelas. Preferir Data API desativada no Supabase, mantendo Storage. Não criar políticas públicas para fazer a API funcionar.
- Não usar reset/seed automático para hospedar; migrações aditivas e bootstrap administrativo preservam contas existentes. Credencial administrativa de nuvem vem do ambiente, com mínimo 12, sem copiar a senha local.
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
- A preparação IA-32 foi concluída: commit 3904b50 publicado após autorização posterior. Tag/feature publicadas conforme IA-33; adaptações ba9585b, suporte Storage b61be32 e correção Vercel 7db2859 publicados na feature. Não executar tarefas pendentes de checkpoints antigos como se serviços/credenciais ainda não existissem; conferir o estado atual antes de ações externas.
- Consulte as seções 20–24 da documentação-mestre para a evolução atual; referências antigas a administrador adiado são históricas. Hospedagem está na seção 24 e no README.

## Documentação
- Consulte DOCUMENTACAO_MESTRE.md, nesta pasta docs, para entender os requisitos e a arquitetura.
- Consulte DOCUMENTACAO_IA.md para conhecer as decisões anteriores e o histórico de utilização da IA.
- Na documentação-mestre, use o cabeçalho e a seção 18.0 como retomada atual; não execute instruções de checkpoints históricos como tarefas novas.
- Consulte TESTES.md para resultados, limites e checklist de validação manual, nesta pasta docs. Requisitos e arquitetura permanecem na documentação-mestre.
- Consulte [UPGRADES DO PROJETO.md](<UPGRADES DO PROJETO.md>) para a evolução funcional desde o seletor demo e a separação local/nuvem. Esse histórico não substitui requisitos, prompts ou evidências de testes.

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
