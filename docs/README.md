
# FerramentaCompartilhada

Plataforma web de economia colaborativa para aluguel e empréstimo gratuito de ferramentas entre vizinhos.

**Atualização: 09/12/2026.** O projeto possui uma versão local e uma versão
hospedada. A `main` mantém o código anterior à hospedagem, cuja base `3904b50`
está protegida pela tag `backup-pre-hospedagem-2026-12-08`. As adaptações de nuvem
estão exclusivamente em `feature/hospedagem`, sem merge na `main`. No IA-39,
foi autorizada a atualização somente dos Markdown nas duas branches, com um
commit documental em cada uma; isso não incorpora código de hospedagem na `main`.

**Acessar a versão hospedada: [FerramentaCompartilhada](https://ferramenta-compartilhada.vercel.app/).**

## Versão local e versão hospedada

| Aspecto | Local, no computador | Hospedada, pela internet |
|---|---|---|
| Interface | [http://127.0.0.1:5173/](http://127.0.0.1:5173/) | [https://ferramenta-compartilhada.vercel.app/](https://ferramenta-compartilhada.vercel.app/) |
| Backend | Express em `127.0.0.1:3000` | Express no Render, acessado pelo proxy da Vercel |
| Banco | PostgreSQL 16 no Docker, volume `postgres_data` | PostgreSQL no Supabase |
| Fotos e capas | Pasta local `backend/uploads/` | Supabase Storage, bucket `imagens` |
| Inicialização | Docker + backend + frontend em execução | Abrir o link público; não exige iniciar serviços no computador |
| Contas e registros | Dados locais anteriores preservados; Ana/Bruno disponíveis conforme seed local | Banco novo, iniciado com administrador; cadastros posteriores pertencem à nuvem |

Os bancos são **independentes e não sincronizam automaticamente**. A implantação
não apagou o banco local nem copiou seus usuários, anúncios, reservas ou fotos.
Uma conta criada no ambiente local não passa a existir no site hospedado.
Na última conferência local, havia **4 usuários, 6 ferramentas e 11 reservas**;
backend, frontend e conexão com PostgreSQL responderam normalmente.

A branch ativa da pasta é `feature/hospedagem`. O teste local mais recente foi
feito nela; a `main` está preservada, mas não foi selecionada novamente para esse
teste. Branches guardam código; banco, `.env` e uploads exigem preservação própria.

Na última verificação da nuvem, a Vercel marcou o frontend como Ready no commit
`7db2859`; a API no Render ficou Live em `b61be32`. Login administrativo, sessão
após recarregar, consulta de usuários e notificações foram verificados. O teste
de upload foi interrompido no seletor de arquivos e **não está aprovado**; fluxo
completo e persistência após redeploy continuam pendentes em [TESTES.md](TESTES.md).

### Abrir a versão hospedada

1. Acesse o [site público](https://ferramenta-compartilhada.vercel.app/).
2. Use **Cadastre-se** para criar uma conta comum ou entre com uma conta já
   cadastrada nesse ambiente. Não há seletor de perfis de demonstração.
3. Após entrar, use catálogo, anúncios, reservas, perfil e notificações.
   Administração aparece apenas para contas com papel ADMIN.

### Acesso administrativo para avaliação do professor

| Campo | Versão hospedada |
|---|---|
| Site | [Abrir FerramentaCompartilhada](https://ferramenta-compartilhada.vercel.app/) |
| E-mail | `admin@adm.com` |
| Senha | `R4F43LS4R477X` |

O `X` final é maiúsculo. Esta credencial foi incluída por solicitação expressa
da equipe para avaliação acadêmica. Ela pertence à conta administrativa da
**versão hospedada**; a senha do administrador local é independente.

Para testar, entre no site com os dados acima e abra **Administração**. A conta
pode consultar usuários e denúncias e executar advertências, suspensões e
reativações com motivo. Use contas de teste para avaliar essas ações.
Para testar o fluxo comum, saia e crie outra conta em **Cadastre-se**.
Não há recuperação de senha por e-mail implementada. No plano gratuito, a API
pode demorar a responder após inatividade.

### Iniciar a instalação local já configurada

Abra o Docker Desktop. Em um PowerShell, inicie o banco:

```powershell
cd C:\FerramentaCompartilhada
$dockerExePath = Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin\docker.exe'
& $dockerExePath compose up -d
```

Em outro terminal, inicie o backend:

```powershell
cd C:\FerramentaCompartilhada\backend
npm.cmd run dev
```

Em um terceiro terminal, inicie o frontend:

```powershell
cd C:\FerramentaCompartilhada\frontend
npm.cmd run dev
```

Abra [a interface local](http://127.0.0.1:5173/). Se os serviços já estiverem
rodando, apenas abra o endereço. Não é necessário rodar seed, reset ou recriar
o banco para voltar a usar o sistema. Para primeira instalação, siga as seções
de PostgreSQL, API e frontend abaixo, preservando arquivos `.env` existentes.

Consulte [o histórico de upgrades](<UPGRADES DO PROJETO.md>) para a evolução desde
o MVP com demonstrações e [Hospedagem na nuvem](#hospedagem-na-nuvem) para operação
dos provedores. Prompts e decisões estão em [DOCUMENTACAO_IA.md](DOCUMENTACAO_IA.md).

## Objetivo

Permitir que moradores anunciem ferramentas de uso eventual e que outros usuários solicitem seu aluguel ou empréstimo.

## Funcionalidades implementadas

Os recursos abaixo estão no código usado localmente e na hospedagem. A extensão
da verificação em cada ambiente está em [TESTES.md](TESTES.md).

- Cadastro com nome, e-mail, telefone com DDD e senha; login e logout.
- Sessão persistida no PostgreSQL por oito horas, com cookie HttpOnly/SameSite=Strict.
- Meu perfil: editar dados pessoais, foto e senha; média/avaliações recebidas e acompanhamento das denúncias enviadas.
- Avaliações separadas de usuários e anúncios, vinculadas a reservas concluídas.
- Denúncias privadas contra participantes, com análise e decisão administrativa.
- Administração de usuários: advertência com motivo, suspensão temporária/permanente e reativação.
- Aba de notificações pessoais para reservas, avaliações e mensagens administrativas.
- Cadastro e gerenciamento de ferramentas.
- Categorias de ferramentas.
- Nova categoria digitada no anúncio e imagem de capa enviada do computador.
- Aluguel pago com valor por diária.
- Empréstimo gratuito limitado a um dia.
- Endereço obrigatório nos anúncios.
- Solicitação e aprovação de reservas.
- Verificação de conflitos entre reservas.
- Pesquisa e filtros de ferramentas.

## Tecnologias

- Frontend: React com Vite
- Backend: Node.js com Express
- Banco de dados: PostgreSQL 16
- ORM: Prisma 7.10.1
- Infraestrutura local: Docker Compose
- Hospedagem: Vercel (frontend), Render (API), Supabase (banco e imagens)
- Versionamento: Git e GitHub

## Estado do desenvolvimento

API Express implementada com diagnóstico em `GET /api/health`. Essa rota confirma apenas
que o servidor está respondendo; ainda não verifica banco de dados.

Frontend React + Vite com catálogo, filtros, detalhes, formulário de anúncio,
gerenciamento de anúncios, reservas enviadas/recebidas, perfil, reputação,
denúncias, administração e notificações.
PostgreSQL 16 configurado via Docker Compose, com volume persistente.
Prisma 7 conectado ao banco, com seis migrações: estrutura inicial,
autenticação, perfil, avaliações/denúncias, administração/notificações e
proteção de acesso público às tabelas por RLS.
A rota `GET /api/health/db` testa a conexão PostgreSQL.
O seed local inclui duas contas completas de teste, quatro categorias e três
anúncios ilustrativos. Ele não foi executado no banco hospedado.
O fluxo de anúncios e reservas está implementado e validado por testes de API.
A revisão manual das novas telas e o ensaio da apresentação ainda estão pendentes.
Consulte [a matriz de verificação e o checklist manual](TESTES.md).

## Ambiente verificado em 10/11/2026

| Ferramenta | Versão / situação observada |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0, disponível via `npm.cmd` |
| Git | 2.56.0.windows.4 |
| Docker Engine / CLI | 29.9.3, motor Linux respondeu |
| Docker Compose | v5.7.0 |

Nesta sessão, o PowerShell bloqueou `npm.ps1`; use `npm.cmd`, sem precisar
alterar a política de execução do Windows.

O comando curto `docker` não foi encontrado nesta sessão. A instalação foi
localizada em `%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin\docker.exe`.
O motor respondeu e havia um contêiner `hello-world` encerrado com código 0.
O banco do projeto foi configurado posteriormente, conforme as instruções abaixo.
Exemplo de consulta no PowerShell:

```powershell
& "$env:LOCALAPPDATA\Programs\DockerDesktop\resources\bin\docker.exe" version
```

Não foi encontrado repositório Git local nesta pasta na inspeção inicial.
Posteriormente, o estudante autorizou publicar o projeto. O Git local foi
inicializado na branch `main`, com remoto
[rafael-mansur/FerramentaCompartilhada](https://github.com/rafael-mansur/FerramentaCompartilhada),
conferido vazio antes do envio. O primeiro envio foi confirmado no commit
[`f6ae94a`](https://github.com/rafael-mansur/FerramentaCompartilhada/commit/f6ae94ad32e2aaa8c1643879cf561457ef164616).
A publicação e suas verificações estão registradas no IA-22 em DOCUMENTACAO_IA.md.
Não foi fabricado histórico retroativo de commits.

## Executar a API no Windows

Requer Node.js 24 e npm. Inicie primeiro o banco conforme a seção PostgreSQL.
Na primeira instalação, ou após obter o projeto:

```powershell
cd C:\FerramentaCompartilhada\backend
npm.cmd ci
npm.cmd run db:configure
npm.cmd run prisma:generate
npm.cmd run db:deploy
# Antes do seed, preencha SEED_TEST_PASSWORD no backend/.env (8–100 caracteres).
npm.cmd run db:seed
npm.cmd run dev
```

Para iniciar sem o monitor de alterações:

```powershell
npm.cmd start
```

Abra `http://127.0.0.1:3000/api/health` no navegador, ou consulte em outro terminal:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

Resposta esperada, com HTTP 200:

```json
{"status":"ok","servico":"FerramentaCompartilhada API"}
```

Use `Ctrl+C` para encerrar o servidor. O modo de desenvolvimento usa nodemon
para reiniciar a API após alterações em arquivos.

A configuração padrão usa `127.0.0.1:3000`, restrita ao computador local.
Opcionalmente, copie `backend/.env.example` para `backend/.env` e ajuste
`HOST` e `PORT`; os scripts carregam esse arquivo quando ele existe.
Não versione `.env` ou credenciais. O exemplo do backend contém somente um
marcador de senha que precisa ser substituído; não é uma credencial funcional.

## Se aparecer EADDRINUSE na porta 3000

Já existe outra execução usando a porta. Mantenha somente um backend aberto:
no terminal da execução anterior, pressione `Ctrl+C` e aguarde encerrar. Depois
execute `npm.cmd run dev` em `backend` no terminal que deseja manter.
O nodemon pode permanecer aberto após um erro; encerre a tentativa duplicada
também antes de começar de novo. Não encerre todos os processos Node do computador.

A mensagem `API disponível` só deve aparecer após a porta estar aberta. Confira
o catálogo entrando na sua conta pela interface; `/api/ferramentas` exige cookie
de sessão e responde 401 quando aberto sem autenticação.
O endereço da interface é `http://127.0.0.1:5173/`; a porta 3000 é somente da API.

## Executar o frontend no Windows

Mantenha o backend em execução em um terminal. Em um segundo terminal:

```powershell
cd C:\FerramentaCompartilhada\frontend
npm.cmd ci
npm.cmd run dev
```

Se as dependências já estiverem instaladas, basta executar `npm.cmd run dev`.
Abra `http://127.0.0.1:5173/`. A página apresenta login/cadastro; após entrar,
o catálogo e a navegação ficam disponíveis.
O painel técnico de conexão foi removido a pedido do estudante. Falhas ao carregar
dados ou realizar ações continuam apresentando mensagens; se o carregamento
inicial falhar, é possível usar Tentar novamente. Não há consulta periódica à
rota health na interface.

O Vite encaminha chamadas `/api` para `http://127.0.0.1:3000` durante o
desenvolvimento; o navegador utiliza a mesma origem do frontend. Se alterar a
porta do backend, copie `frontend/.env.example` para `frontend/.env`, ajuste
`API_PROXY_TARGET` e reinicie o frontend. Essa variável configura apenas o
servidor Vite e não precisa do prefixo público `VITE_`.

A porta 5173 é fixa: se estiver ocupada, o Vite informa erro em vez de escolher
outra porta. Encerre somente o processo de desenvolvimento que você iniciou.

Para verificar a geração dos arquivos estáticos:

```powershell
cd C:\FerramentaCompartilhada\frontend
npm.cmd run build
```

O resultado fica em `frontend/dist/`, ignorado pelo Git. O build não inicia um
servidor de API. Localmente, use `npm.cmd run dev` com o proxy Vite; na nuvem,
`frontend/vercel.ts` configura o proxy para a API do Render.

O sistema abre na tela de login. Use Cadastre-se para criar uma conta com nome,
e-mail, telefone com DDD e senha de 8 a 100 caracteres. A tela informa somente
o mínimo de 8 caracteres, mantendo o máximo sem exibição. O cadastro já inicia a
sessão. O cabeçalho mostra o nome da pessoa e o botão Sair; para usar outra conta,
saia e entre com outro e-mail. Não existe mais seletor de perfis.

Contas locais de teste: `ana@example.test` (Ana Teste, telefone fictício
11900000001) e `bruno@example.test` (Bruno Teste, 11900000002). A senha inicial
é definida por `SEED_TEST_PASSWORD` em `backend/.env`, ignorado pelo Git.
O seed não redefine senhas de contas já configuradas.

Para atualizar **somente** as duas contas em um banco existente, sem criar
anúncios/categorias de exemplo novamente, após aplicar a migração execute em backend:

```powershell
node --env-file=.env prisma/seed.js --usuarios
```

Para um banco existente, a atualização é `npm.cmd run prisma:generate` e
`npm.cmd run db:deploy`. Não use reset. A migração preserva IDs, anúncios e reservas;
usuários antigos sem senha permanecem sem acesso até provisionamento explícito.
Os campos senhaHash/telefone aceitam nulo no esquema somente para essa transição;
todo cadastro novo exige ambos pela API. O seed completa Ana/Bruno sem trocar IDs.

## Executar o PostgreSQL 16 no Windows

Abra o Docker Desktop e, no PowerShell, entre na raiz do projeto:

```powershell
cd C:\FerramentaCompartilhada
$dockerExePath = Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin\docker.exe'
```

Se sua instalação disponibilizar o comando `docker`, ele também pode ser usado
no lugar de `& $dockerExePath` nos comandos seguintes.

Nesta configuração inicial, o `.env` local da raiz foi criado com uma senha
aleatória, sem exibi-la na conversa. Ele é ignorado pelo `.gitignore`.
Em outra máquina, copie `.env.example` para `.env` **somente se ainda não existir**
e preencha `POSTGRES_PASSWORD` com sua própria senha antes de iniciar o banco.
O exemplo versionável mantém a senha vazia e o Compose rejeita senha ausente.

```powershell
& $dockerExePath compose config --quiet
& $dockerExePath compose up -d --wait
& $dockerExePath compose ps
```

O serviço se chama `db` e utiliza a imagem oficial `postgres:16.15-bookworm`.
O banco `ferramentacompartilhada` e o usuário `ferramenta` são os padrões.
A porta publicada é `127.0.0.1:5432`, restrita ao próprio computador.
Se ela estiver ocupada, ajuste `POSTGRES_PORT` no `.env` e execute o comando
de inicialização novamente. Não encerre serviços de outros projetos.

Para consultar a versão e abrir o console SQL, com os padrões acima:

```powershell
& $dockerExePath compose exec db psql -U ferramenta -d ferramentacompartilhada -c 'SELECT version();'
& $dockerExePath compose exec db psql -U ferramenta -d ferramentacompartilhada
```

Use `\q` para sair do console SQL. Se alterar usuário/banco no `.env`, ajuste
também os argumentos desses comandos.

Para parar ou reiniciar:

```powershell
& $dockerExePath compose stop db
& $dockerExePath compose up -d --wait
# Ou, para apenas reiniciar um banco em execução:
& $dockerExePath compose restart db
```

Os dados ficam no volume nomeado `ferramentacompartilhada_postgres_data`.
Parar ou reiniciar o serviço preserva esse volume. Não use `down -v` nem remova
o volume se quiser manter os dados. Alterar usuário, senha ou nome de banco no
`.env` não reconfigura automaticamente um volume já inicializado; mudanças de
credenciais precisam ser feitas também no PostgreSQL, sem apagar o banco.

O `.env` da raiz é do Compose; o `backend/.env` contém a conexão Prisma.
A API `/api/health` continua independente do PostgreSQL.

Verificação técnica em 10/11/2026: PostgreSQL 16.15 saudável, fuso
`America/Sao_Paulo` e registro de teste preservado após reiniciar o contêiner.
A tabela e o esquema usados exclusivamente nessa verificação foram removidos;
As tabelas da aplicação foram criadas posteriormente pela migração inicial Prisma.

## Entender os serviços e testar interrupções

São três processos independentes no mesmo computador:

| Serviço | Onde roda | Função |
|---|---|---|
| Frontend React/Vite | Terminal em `frontend`, porta 5173 | Entrega a página ao navegador. |
| Backend Node/Express | Terminal em `backend`, porta 3000 | Executa regras e acessa os dados via Prisma. |
| PostgreSQL | Docker Desktop, contêiner `ferramentacompartilhada-db-1`, porta 5432 | Armazena anúncios, categorias, usuários e reservas. |

O Compose descreve o banco e o volume. Os dados ficam no volume
`ferramentacompartilhada_postgres_data`, gerenciado pelo Docker; não dependem
de deixar um terminal Node aberto. Capas enviadas ficam separadamente em
`backend/uploads/`. No Docker Desktop, procure esse contêiner para acompanhar
se o PostgreSQL está executando.

Se desligar a API, o Vite ainda pode entregar a página. Conteúdo já carregado
pode continuar visível até atualizar ou realizar uma operação. Uma nova busca,
troca de tela ou tentativa de salvar deve apresentar erro. A mesma lógica vale
para o banco parado: a página continua disponível, mas operações de dados falham.
Não há monitor técnico permanente na tela nem limpeza automática de todos os
dados exibidos quando um serviço para.

Para testar o backend manualmente, pressione `Ctrl+C` apenas no terminal dele,
deixe o frontend aberto e faça uma busca ou atualize a página. Depois execute
`npm.cmd run dev` novamente em `backend` e repita a busca/atualize a página.

Para testar o banco, com Docker Desktop aberto, execute na raiz do projeto:

```powershell
cd C:\FerramentaCompartilhada
$dockerExePath = Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin\docker.exe'
& $dockerExePath compose stop db
# Faça uma busca no site: a consulta aos dados deve falhar.
& $dockerExePath compose up -d --wait
# Faça uma nova busca/atualize a página para consultar os dados novamente.
```

`stop db` preserva o volume. Não use `down -v` nem remova volumes neste teste.
A rota `/api/health` confirma somente o processo da API; `/api/health/db`
verifica o PostgreSQL. Com banco parado, é esperado a primeira responder 200
e a segunda 503. Isso não significa que operações de dados estejam disponíveis.

## Prisma, migrações e dados fictícios

Execute os comandos Prisma dentro de `backend/`.
`npm.cmd run db:configure` monta a `DATABASE_URL` no `backend/.env` a partir
do `.env` da raiz, codificando usuário e senha na URL sem exibir credenciais.
Uma `DATABASE_URL` já preenchida é preservada. Se mudar porta/credenciais,
atualize a conexão local conscientemente para corresponder ao banco existente.

```powershell
cd C:\FerramentaCompartilhada\backend
npm.cmd run prisma:validate
npm.cmd run prisma:generate
npm.cmd run db:deploy
npm.cmd run db:seed
npm.cmd run db:status
npm.cmd run test:db
```

- `prisma:generate`: gera o cliente local ignorado pelo Git. Execute após
  `npm.cmd ci` e após mudar o modelo.
- `db:deploy`: aplica as migrações existentes sem apagar o banco.
- `db:seed`: garante Ana Teste, Bruno Teste, quatro categorias e três ferramentas
  ilustrativas sem sobrescrever registros existentes. As ferramentas são
  identificadas por título/proprietário; renomear uma delas pode levar o seed
  a recriar o anúncio original. Não execute o seed durante a apresentação.
- `test:db`: exige banco migrado; valida relações, Decimal, DATE e chave
  estrangeira. Os registros válidos de teste usam transação revertida ao final.

Para uma alteração futura de modelo, crie uma nova migração revisável com
`npm.cmd run db:migrate -- --name nome_da_alteracao`. Não use reset nem aceite
apagar o banco para resolver divergências sem antes analisar o estado real.
Não edite uma migração já aplicada.

O arquivo `prisma.config.ts` configura a CLI do Prisma 7; a aplicação continua
em JavaScript. O cliente Prisma gerado em TypeScript é executado pelo Node 24.
A conexão usa `@prisma/adapter-pg`, com limite de cinco conexões e timeout
de aquisição de cinco segundos. Autenticação real foi adicionada em 08/12/2026.

Com a API em execução:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/api/health/db
```

Retorno esperado: `{"status":"ok","banco":"PostgreSQL"}`. Quando o banco não
está acessível, essa rota responde HTTP 503 com mensagem genérica, sem revelar
credenciais. A rota `/api/health` permanece disponível para diagnóstico manual,
mas não é consultada periodicamente nem exibida como indicador no frontend.

Os modelos já definem endereços obrigatórios como colunas não nulas, enums,
datas `DATE`, valores `Decimal(10,2)` e relações que impedem exclusões de registros
referenciados. Os serviços da API validam textos, modalidades/preços, datas,
diárias, permissões e aprovação sem conflitos. As tabelas por si só não garantem
todas essas regras de negócio.

## Demonstração do marketplace

1. Inicie banco, backend e frontend conforme as seções anteriores.
2. Entre como Bruno; abra a furadeira de Ana e solicite três
   datas consecutivas: R$ 15 por dia, total R$ 45. A reserva começa pendente.
3. Use Sair e entre como Ana; em Solicitações recebidas, aprove o pedido.
4. Saia e entre como Bruno para ver o status e endereço fictício em Minhas reservas.
5. Envie outro pedido para o mesmo período. Ao tentar aprová-lo como Ana,
   a API rejeita com conflito e mantém o pedido pendente.
6. Use a escada gratuita para demonstrar retirada/devolução na mesma data.

As datas são inclusivas e não incluem horário. Retirada passada é rejeitada
conforme `America/Sao_Paulo`. O backend recalcula valores e ignora total/status
enviados pelo cliente. Pedidos pendentes podem se sobrepor; a aprovação usa
transação e bloqueio da linha da ferramenta no PostgreSQL para serializar
decisões concorrentes. A integridade depende de realizar as aprovações pela API;
uma edição SQL direta pode ignorar as regras de serviço.

Somente o proprietário selecionado edita/desativa seus anúncios e decide pedidos.
O solicitante cancela seus pedidos pendentes. Após a aprovação, tanto o
solicitante quanto o proprietário podem usar Cancelar reserva em seus painéis.
A reserva passa a CANCELADA, permanece no histórico e deixa de ocupar as datas.
O proprietário também pode concluir uma aprovada a partir da data de devolução.
Reservas já concluídas, recusadas ou canceladas não podem ser canceladas.
Alterações de preço/modalidade são bloqueadas enquanto houver pedidos pendentes
ou aprovados para preservar a oferta; outros campos podem ser editados. Valores
de reservas permanecem armazenados como histórico.

Desativar não apaga anúncio ou reservas: oculta o anúncio do catálogo e impede
novos pedidos/aprovações. Não há tela de reativação nesta entrega.
Endereço completo aparece ao proprietário em seus anúncios/pedidos e ao
solicitante somente enquanto a reserva estiver aprovada. O catálogo e os
detalhes públicos retornam apenas bairro/cidade.

## Categoria e capa do anúncio

No formulário Anunciar/Editar, selecione **Outra categoria…** e digite um nome
de até 60 caracteres. Ao salvar, a categoria é criada ou reutilizada, ignorando
diferenças de maiúsculas e espaços repetidos. Ela aparece no seletor e nos filtros
após salvar. Não há uma tela administrativa de categorias.

Em **Imagem de capa**, escolha uma ilustração pronta ou **Enviar imagem do
computador**. É aceita uma única capa JPG, PNG ou WebP de até 5 MB, com prévia
antes de salvar. Na edição, selecionar outro arquivo substitui a capa; deixar
sem novo arquivo mantém a atual. Também é possível voltar a uma ilustração.

As capas ficam em `backend/uploads/`, criada automaticamente e ignorada pelo
Git. O banco armazena apenas o caminho. Ao substituir, a capa anterior é
removida se não estiver em uso por outro anúncio. Desativar um anúncio preserva
sua imagem e histórico. Para transferir todos os anúncios com fotos a outra
máquina, preserve tanto o banco quanto essa pasta; as capas não vão ao GitHub.

O backend serve as imagens em `/uploads/` e o Vite encaminha esse caminho ao
backend durante o desenvolvimento. Após esta alteração, reinicie o Vite caso
a configuração de proxy não tenha sido recarregada automaticamente.

POST/PUT de ferramentas aceitam JSON para ilustrações e `multipart/form-data`
para envio de arquivo no campo `capa`. Para categoria digitada, use
`categoriaId=OUTRA` e `categoriaNome`. Na edição sem novo arquivo, mantenha
`imagemUrl` com o caminho atual. O upload usa Multer 2.5.0.

## Contrato resumido da API

Identificação: cookie de sessão HttpOnly emitido em login/cadastro, enviado
automaticamente pelo navegador na mesma origem. O header `x-usuario-demo` não é
aceito e `/api/usuarios-demo` foi removido. Todas as rotas de categorias, ferramentas
e reservas retornam 401 sem sessão válida. Rotas health permanecem para diagnóstico.

| Autenticação | Função |
|---|---|
| `POST /api/auth/cadastro` | Nome, email, telefone, senha; cria conta e inicia sessão |
| `POST /api/auth/login` | Email e senha; inicia sessão |
| `GET /api/auth/eu` | Dados da conta autenticada, sem hash de senha |
| `POST /api/auth/logout` | Revoga sessão e limpa cookie |

Sessão fixa de oito horas, token aleatório de 32 bytes e somente SHA-256 do token
no banco. Senhas usam scrypt (N=131072, r=8, p=1), salt individual e comparação
em tempo constante. Cadastro/login têm limite de 30 tentativas por IP a cada
15 minutos, mantido na memória deste processo. POST/PUT/PATCH/DELETE rejeitam
Origin diferente do Host e `Sec-Fetch-Site: cross-site`; o proxy Vite preserva Host.
Cookie Secure é habilitado em NODE_ENV=production e exige HTTPS nesse ambiente.

| Rotas | Função |
|---|---|
| `GET /api/categorias` | Categorias para anúncios e filtros |
| `GET /api/ferramentas` | Catálogo; filtros `nome`, `categoriaId`, `bairro`, `modalidade` |
| `GET /api/ferramentas/:id` | Detalhes públicos |
| `GET /api/ferramentas/minhas` | Anúncios do perfil, inclusive desativados |
| `POST /api/ferramentas`, `PUT /api/ferramentas/:id` | Criar/editar anúncio |
| `PATCH /api/ferramentas/:id/desativar` | Desativar preservando histórico |
| `POST /api/reservas` | Solicitar com `ferramentaId`, `dataRetirada`, `dataDevolucao` |
| `GET /api/reservas/minhas`, `GET /api/reservas/recebidas` | Painéis do perfil |
| `PATCH /api/reservas/:id/aprovar` | Aprovar sem sobreposição |
| `PATCH /api/reservas/:id/recusar` | Recusar pendente |
| `PATCH /api/reservas/:id/cancelar` | Solicitante cancela pendente; solicitante ou proprietário cancela aprovada |
| `PATCH /api/reservas/:id/concluir` | Proprietário conclui aprovada |

Erros de validação usam HTTP 400, permissão 403, recurso ausente 404 e conflito
de datas/estado 409, com JSON `{ "erro": "CODIGO", "mensagem": "Explicação" }`.

## Verificar o trabalho

```powershell
cd C:\FerramentaCompartilhada\backend
npm.cmd test
cd C:\FerramentaCompartilhada\frontend
npm.cmd run build
```

Os testes exigem o banco configurado e migrado. Criam registros fictícios
exclusivos e removem somente seus próprios registros ao terminar. Há cobertura
de validações, modalidades, permissões, transições, endereço público e duas
aprovações concorrentes. O driver pg ainda emite um aviso de depreciação em
transações; os testes passam e o aviso está documentado.

O projeto começou como entrega acadêmica e evoluiu para contas reais, perfil,
administração, notificações, avaliações, denúncias e hospedagem. Recuperação de
senha, verificação de e-mail/telefone, pagamentos, chat e galeria continuam futuros.
Login/cadastro foram publicados em 0146f6a e a base funcional em 3904b50;
adaptações de nuvem estão na feature/hospedagem. Última suíte completa dessa
feature: 72 testes aprovados; após corrigir o proxy, os 10 de hospedagem passaram.
Kanban e revisão completa da dupla continuam pendentes; consulte TESTES.md.

## Usar Meu perfil

Após entrar, clique na aba **Meu perfil** ou no seu nome/foto no cabeçalho.
Você pode editar nome, e-mail e telefone e salvar as alterações. E-mail e telefone
não são acrescentados ao catálogo; os dados de contato ficam na sua própria tela.
Para alterar o e-mail, informe a senha atual; o novo endereço será usado no login.

Em Foto de perfil, escolha uma imagem JPG, PNG ou WebP de até 5 MB, confira a
prévia e clique em Salvar foto. Pode substituir a imagem, cancelar a escolha ou
remover a foto salva. Sem imagem (ou se ela não carregar), aparecem as iniciais.
Nome/foto do cabeçalho acompanham o que foi salvo. As fotos ficam em uploads,
fora do Git; preserve essa pasta e o banco ao transferir o sistema.

Em Alterar senha, informe senha atual, nova senha e confirmação. O mínimo é 8
caracteres e o máximo interno é 100, sem exibir esse máximo no formulário.
Ao trocar e-mail ou senha, as outras sessões são revogadas e esta sessão é renovada.
A seção de avaliação mostra a média real e a quantidade recebida; sem notas,
mostra **Ainda sem avaliações**. Mais abaixo estão as avaliações recebidas e
**Minhas denúncias**, acessíveis também pelos links no resumo do perfil.

Banco existente: em backend, execute `npm.cmd run prisma:generate` e
`npm.cmd run db:deploy`, depois reinicie a API se ela não tiver recarregado.
A migração adicional só acrescenta fotoUrl opcional em Usuario; não exige seed,
reset ou recriação de contas. Ela já foi aplicada no ambiente local desta revisão.

| Rotas de perfil (sessão obrigatória) | Função |
|---|---|
| `GET /api/perfil` | Dados da própria conta, foto, criação, média/total de avaliações e quantidade de denúncias enviadas/em aberto |
| `PUT /api/perfil` | Nome, email, telefone; senhaAtual para mudar e-mail |
| `PUT /api/perfil/senha` | senhaAtual, senhaNova, confirmacaoSenha |
| `PUT /api/perfil/foto` | Uma imagem multipart no campo foto |
| `DELETE /api/perfil/foto` | Remove foto, preservando a conta |

## Avaliações e denúncias

Nas listas Minhas reservas/Solicitações recebidas, uma reserva **concluída**
oferece **Avaliar participante**. Cada pessoa pode dar de 1 a 5 estrelas ao outro
participante, uma vez por reserva, com comentário opcional de até 500 caracteres.
Quem utilizou a ferramenta também pode **Avaliar anúncio**, com nota/comentário
independentes da avaliação do proprietário. Isso vale para aluguel e empréstimo.
Depois do envio, a avaliação não pode ser editada ou excluída pelo usuário.

O perfil exibe a média de avaliações de pessoa, arredondada a uma casa decimal,
e a quantidade total. Catálogo/Meus anúncios exibem as notas dos anúncios.
Nos detalhes, abra Avaliações do anúncio ou Avaliações do proprietário para
consultar comentários. Listas têm dez registros por página; contatos, endereços
e denúncias não aparecem nas avaliações.

**Denunciar usuário** fica na reserva em qualquer estado, inclusive cancelada
ou recusada. O alvo é automaticamente o outro participante. Escolha motivo e
descreva o ocorrido (10–2000 caracteres); uma denúncia por pessoa/reserva.
Denúncias são exclusivamente de usuários; não existe denúncia de anúncio.
Minhas denúncias mostra somente os registros que você enviou, com número,
reserva, usuário denunciado, motivo, descrição, data e status.

O registro começa **Aberta · aguardando análise**. Administradores podem iniciar
análise, resolver, considerar improcedente ou aplicar advertência/suspensão,
sempre com motivo. Usuários comuns não mudam status; quantidade de denúncias
não reduz nota nem gera bloqueio automático.
Denúncias recebidas não são expostas no perfil nem nas listas de reservas.

| Rotas (sessão obrigatória) | Função |
|---|---|
| `POST /api/reservas/:id/avaliacao-usuario` | nota, comentario; avalia o outro participante |
| `POST /api/reservas/:id/avaliacao-anuncio` | nota, comentario; solicitante avalia anúncio |
| `POST /api/reservas/:id/denuncia` | motivo, descricao; registra denúncia do outro participante |
| `GET /api/usuarios/:id/avaliacoes?pagina=1` | Média/quantidade e lista de avaliações da pessoa |
| `GET /api/ferramentas/:id/avaliacoes?pagina=1` | Média/quantidade e lista do anúncio |
| `GET /api/denuncias/minhas?pagina=1` | Somente denúncias enviadas pela conta da sessão |

A migração adicional `20261208180000_avaliacoes_denuncias` já foi aplicada no
ambiente local. Em outra instalação, gere o cliente e aplique as migrações em
backend conforme os comandos anteriores. Não é necessário seed ou reset;
as notas iniciais ficam vazias, sem avaliações fictícias.

## Administrador e moderação

A conta local **admin@adm.com** já foi criada com a senha solicitada pelo
estudante, mantida somente em ADMIN_PASSWORD no backend/.env. Para acessar,
use Sair na conta atual, entre com os dados administrativos e abra
**Administração**. A área só aparece para papel ADMIN e a API também exige esse
papel em toda requisição; conhecer o endereço ou enviar papel no cadastro não concede acesso.

Em **Usuários**, pesquise por nome/e-mail e filtre por situação da conta.
Gerenciar conta permite advertir, suspender até uma data/hora, suspender
permanentemente ou reativar. Toda decisão exige motivo (10–2000 caracteres) e
fica no histórico com administrador e data. Contas administrativas são protegidas
dessas penalidades, incluindo a própria conta em uso. Não há exclusão de usuários
nem promoção de contas pelo painel nesta etapa.

Em **Denúncias**, veja relato, motivo, reserva, denunciante e denunciado. Pode
iniciar análise, resolver sem penalidade, considerar improcedente ou advertir/
suspender o denunciado. Advertir/suspender encerra o caso como Resolvida;
decisões finais não são reaplicadas. Denunciante acompanha status/motivo na sua
lista e recebe notificação. Histórico e notificações são gravados atomicamente
com a decisão; denúncias antigas são preservadas e também aparecem no painel.

Suspensões encerram sessões abertas. No próximo login com credenciais corretas,
o usuário recebe o motivo e o término (temporária) ou indicação permanente.
Após o prazo temporário, o login volta automaticamente; suspensão permanente
exige reativação administrativa. Reservas/histórico não são apagados ou cancelados
automaticamente. Anúncios de contas suspensas deixam do catálogo e não aceitam
novos pedidos; solicitantes suspensos não têm pedidos pendentes aprovados.

Para outra instalação, aplique as migrações, preencha ADMIN_EMAIL e
ADMIN_PASSWORD no backend/.env e execute em backend:

```powershell
npm.cmd run admin:configure
```

O comando cria uma conta ADMIN completa com telefone fictício. Se já existir
ADMIN com o e-mail, preserva senha/dados; se for conta comum, recusa promover.
Não coloque credenciais de infraestrutura ou outras senhas no .env.example,
código ou documentos. A única exceção solicitada no IA-40 é a conta de avaliação
acadêmica da versão hospedada, explicitamente identificada neste README.

## Notificações

A aba **Notificações** mostra novas solicitações, aprovação/recusa/cancelamento/
conclusão de reservas, avaliações recebidas e mensagens administrativas. O contador
de não lidas e a lista aberta atualizam a cada 30 segundos e ao voltar à janela.
É possível marcar uma ou todas como lidas; cada conta só acessa suas próprias
notificações. Listagem paginada de dez itens, sem exclusão nesta etapa.

Advertências incluem o motivo escrito pelo administrador. Suspensões e
reativações também ficam registradas. Conta suspensa precisa recuperar o acesso
para ler a aba, mas recebe a justificativa no login. Administradores recebem
avisos de novas denúncias; decisões notificam quem denunciou. Não há e-mail,
SMS ou notificações retroativas de eventos anteriores à implantação.

| Rotas adicionais (sessão obrigatória) | Função |
|---|---|
| GET /api/notificacoes e /api/notificacoes/resumo | Lista pessoal e contador de não lidas |
| PUT /api/notificacoes/:id/lida e /api/notificacoes/lidas | Marcar uma/todas da própria conta |
| GET /api/admin/usuarios e /api/admin/usuarios/:id | Lista administrativa e últimas 20 decisões |
| POST /api/admin/usuarios/:id/acao | Advertir, suspender temporária/permanente ou reativar |
| GET /api/admin/denuncias | Fila administrativa com filtros |
| POST /api/admin/denuncias/:id/decisao | Analisar, resolver, improcedência ou penalidade |

Migração `20261208200000_administracao_notificacoes` já aplicada localmente,
preservando contas, reservas, avaliações e denúncia existentes. Não precisa reset/seed.

## Hospedagem na nuvem

Os serviços já foram provisionados. A interface pública está em
[ferramenta-compartilhada.vercel.app](https://ferramenta-compartilhada.vercel.app/)
e o diagnóstico do banco em
[/api/health/db no Render](https://ferramentacompartilhada-api.onrender.com/api/health/db).
As instruções abaixo são referência para manutenção ou uma nova implantação;
não é necessário recriar os serviços para usar o site existente.

| Serviço | Responsabilidade | Configuração versionada |
|---|---|---|
| Vercel | React/Vite e proxy de `/api` para Render; imagens locais legadas por `/uploads` | [frontend/vercel.ts](../frontend/vercel.ts) |
| Render | API Express, sessões, regras e provisionamento administrativo | [render.yaml](../render.yaml) |
| Supabase | PostgreSQL e bucket de imagens persistentes | Prisma/migrações e variáveis do backend |

O navegador continua acessando `/api` no domínio do frontend. O proxy injeta um
segredo para o backend; o cookie de sessão permanece HttpOnly, Secure em produção,
SameSite=Strict e sem Domain. Não é necessário habilitar CORS público ou guardar
tokens no localStorage. A API não é cacheada. Uploads vão do backend ao Storage;
a chave de serviço não é enviada ao navegador. O fluxo foi baseado na
[configuração programática da Vercel](https://vercel.com/docs/project-configuration/vercel-ts)
e nos [rewrites externos](https://vercel.com/docs/routing/rewrites).

### 1. Preservação e preparação

- Conferir `git branch --show-current`: deve ser `feature/hospedagem`.
- A tag de segurança continua em `3904b50`. A `main` conserva o código dessa
  base e recebe apenas a atualização documental IA-39; não fazer merge da feature.
- A tag guarda arquivos versionados. Fazer backup separado do PostgreSQL e de
  `backend/uploads/` antes de transferir dados; `.env` não entra no Git.
- Não substituir a DATABASE_URL local pela de produção para executar testes.
  A suíte cria/remove registros de teste e deve continuar apontando para Docker.
- A publicação das adaptações na nova branch foi autorizada no IA-35. O deploy
  inicial foi concluído nos provedores. Na configuração atual, Vercel acompanha
  feature/hospedagem; Render está com deploy automático Off e exige publicação
  manual para atualizar a API. Nunca enviar `.env`.

### 2. Supabase: banco e Storage

1. Criar um projeto Supabase e guardar a senha do banco no gerenciador de segredos.
2. Em Connect, copiar a URL **Session pooler, porta 5432**, acessível por IPv4.
   Para este backend persistente, usar essa URL em DATABASE_URL. Em DIRECT_URL,
   usar também Session pooler ou conexão direta se houver IPv6 disponível.
   Não usar Transaction pooler/porta 6543 para migrations.
3. As URLs de produção devem usar `sslmode=verify-full`; codificar caracteres
   especiais da senha. O adapter verifica TLS/hostname. Se a cadeia exigir CA,
   preencher DATABASE_SSL_CA com o PEM do certificado oficial. Para o CLI de
   migrations, usar `sslrootcert` na DIRECT_URL apontando ao certificado montado
   como Secret File no Render. Não usar `rejectUnauthorized:false` ou `no-verify`.
4. Desativar a **Data API** nas configurações do Supabase: a aplicação acessa
   o banco somente pelo backend/Prisma. Usar o mesmo proprietário de tabelas
   para executar migrations e a API. A migração adicional habilita RLS nas dez
   tabelas sem políticas públicas; não criar acesso anônimo a usuários/sessões.
5. Criar um bucket público de leitura, por exemplo `imagens`, com limite de
   **5 MB** e tipos `image/jpeg`, `image/png`, `image/webp`. As fotos/capas são
   públicas por URL; não armazenar documentos ou imagens confidenciais nele.
   Não conceder políticas públicas de upload/delete: escrita é feita pelo
   backend com a chave secreta atual. Guardar SUPABASE_URL, nome do bucket e chave.

Referências: [Prisma com Supabase](https://supabase.com/docs/guides/database/prisma),
[conexão e TLS](https://supabase.com/docs/guides/database/connecting-to-postgres)
e [Storage](https://supabase.com/docs/guides/storage/uploads/standard-uploads).

### 3. Render: backend

Para uma nova instalação, importar o repositório como Blueprint, escolhendo **feature/hospedagem** e
`render.yaml` na raiz. O template usa plano free, root `backend`, Node 24,
`HOST=0.0.0.0` e a PORT fornecida pela plataforma. Build:
`npm ci --include=dev && npm run prisma:generate`; start: `npm run start:cloud`.
O start valida o ambiente, aplica migrations existentes, garante o administrador
e inicia a API. Não faz reset, seed de anúncios ou troca de senhas existentes.
Deploy automático fica desligado inicialmente; disparar manualmente após revisar.
O serviço atual foi criado pelo formulário Web Service com os mesmos parâmetros,
plano Free e região Oregon. Nele, DATABASE_SSL_CA foi necessária e configurada
com o certificado público oficial Supabase Root 2021, mantendo TLS verificado.

| Variável no Render | Preencher com |
|---|---|
| APP_ORIGIN | Origem HTTPS exata do frontend, como `https://SEU-PROJETO.vercel.app`, sem caminho |
| API_PROXY_SECRET | Segredo aleatório de pelo menos 32 caracteres, igual ao da Vercel |
| DATABASE_URL | Session pooler Supabase com TLS, para a API |
| DIRECT_URL | Session pooler ou conexão direta com TLS, para migrations |
| DATABASE_SSL_CA | Opcional: CA PEM oficial; não é senha nem desativa validação TLS |
| UPLOAD_STORAGE | `supabase` (já no template) |
| SUPABASE_URL | Origem HTTPS do projeto Supabase |
| SUPABASE_STORAGE_BUCKET | Nome do bucket público de imagens |
| SUPABASE_SECRET_KEY | Chave atual `sb_secret_...`; somente no backend Render |
| ADMIN_EMAIL / ADMIN_PASSWORD | Conta administrativa da nuvem; senha nova com 12–100 caracteres |

O Storage envia a chave atual apenas em `apikey`, pois `sb_secret` não é JWT.
Instalações anteriores podem manter SUPABASE_SERVICE_ROLE_KEY como fallback.
Referência: [tipos e uso das chaves Supabase](https://supabase.com/docs/guides/getting-started/api-keys).

Gerar o segredo de proxy localmente, copiar aos dois painéis e não versionar:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Reservar o nome do projeto Vercel para saber sua URL estável. Caso ela mude,
atualizar APP_ORIGIN no Render e fazer redeploy. O health check é `/api/health/db`;
deve responder 200 após as migrations. As demais rotas `/api` exigem o proxy
autenticado da Vercel. Consultar diretamente a API no Render pode retornar 403.

O bootstrap administrativo é idempotente: preserva ADMIN existente e recusa
promover conta comum com o mesmo e-mail. Uma alteração de ADMIN_PASSWORD no
painel não redefine senha de conta já criada. Não copiar a senha de teste local.
As categorias podem ser criadas pelo fluxo “Outra categoria” do primeiro anúncio.

O [Render exige bind em 0.0.0.0](https://render.com/docs/web-services).
Seu [filesystem é efêmero](https://render.com/docs/deploys); por isso produção
recusa armazenamento local. O [plano gratuito](https://render.com/docs/free)
pode suspender o serviço por inatividade; o frontend de produção aguarda até
90 segundos por requisição, sem repetir operações automaticamente. As derivações
de senha em produção ficam limitadas a duas simultâneas para conter uso de memória.

### 4. Vercel: frontend

1. Para uma nova instalação, importar o mesmo repositório; Root Directory:
   **frontend**, framework Vite, Node **24.x**. Definir em Environments → Production
   o **Branch Tracking como feature/hospedagem** antes
   de utilizar essa implantação como ambiente principal de testes.
2. Configurar **BACKEND_URL** com a origem HTTPS efetiva do serviço Render,
   sem `/api`; configurar **API_PROXY_SECRET** com o mesmo valor do Render.
   Esses nomes não têm prefixo `VITE_` e são usados pela configuração do proxy.
   Não cadastrar senhas, DATABASE_URL ou service_role no frontend.
3. A configuração `vercel.ts` fornece install `npm ci`, build `npm run build`
   e output `dist`, encaminhando API/uploads ao Render. Falta de variáveis
   interrompe a avaliação da configuração, evitando URLs fictícias em produção.
   O transform usa `args: '$API_PROXY_SECRET'` e `env: ['API_PROXY_SECRET']`;
   a Vercel resolve o valor no proxy, sem serializá-lo na configuração pública.
4. Confirmar a URL estável e ajustar APP_ORIGIN no Render antes de testar login.
   URLs aleatórias de Preview não são liberadas automaticamente. Para Preview,
   usar backend/banco de teste separado com origem exata e segredo próprios.

### 5. Validar implantação e transferir dados somente após revisão

Pelo endereço Vercel: testar cadastro, login, reload com sessão, logout, perfil,
foto, capa do anúncio, reserva, avaliações e administração. Conferir notificações,
cookie Secure/HttpOnly/Strict, ausência de cache pessoal e bloqueio de outro domínio.
Fazer redeploy do Render e confirmar que imagens e dados continuam disponíveis.
Validar a separação de IPs pelo proxy e os limites de autenticação no ambiente real.

Já conferidos: frontend Ready, API Live, health/db, login administrativo, sessão
após reload, consulta administrativa e notificações vazias. No IA-40, login,
consulta da sessão e logout HTTP foram aprovados novamente. Os demais cenários
acima continuam na checklist; implantação publicada não significa teste completo.

O deploy em banco vazio começa com o administrador, sem copiar automaticamente
contas, sessões ou anúncios do computador. Para preservar também os dados na
nuvem, planejar exportação/importação do schema público e copiar as imagens
locais para o Storage, atualizando suas referências. Fazer isso em etapa própria,
com backup e conferência de IDs; não executar seed/reset sobre os dados existentes.
Os testes locais de Storage usam provedor simulado, não comprovam credenciais
ou permissões de um projeto Supabase real. A checklist completa está em [TESTES.md](TESTES.md).

## Documentação

| Arquivo | Função |
|---|---|
| Este README | Apresentar o projeto e permitir instalar, executar e resolver problemas comuns. |
| [Documentação-mestre](DOCUMENTACAO_MESTRE.md) | Requisitos, arquitetura, dados, decisões, rastreabilidade e estado atual. |
| [Registro de uso da IA](DOCUMENTACAO_IA.md) | Prompts reais, iterações, erros, correções e critérios de aceitação técnica. |
| [Testes](TESTES.md) | Resultados e limites da verificação; validações manuais pendentes. |
| [AGENTS.md](AGENTS.md) | Orientar agentes que forem trabalhar nos arquivos. |
| [UPGRADES DO PROJETO.md](<UPGRADES DO PROJETO.md>) | Histórico das melhorias desde o MVP demonstrativo até os ambientes local e hospedado. |

Evite manter cópias divergentes dos requisitos: a documentação-mestre é a
referência do produto. Consulte sua seção 19 para ligar requisitos ao código e
aos testes. Checkpoints históricos não substituem o estado atual.

Todos os Markdown do projeto ficam em `docs/`, por solicitação do estudante.
Os comandos de execução continuam sendo executados na raiz, backend ou frontend
conforme indicado; mover a documentação não altera a execução da aplicação.

Os próximos passos são revisar as telas com o checklist manual de TESTES.md
e organizar o Kanban e as evidências de participação da dupla.
Kanban e confirmação do prazo acadêmico
continuam pendentes conforme a documentação-mestre.
