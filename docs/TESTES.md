# Verificação atual — 09/12/2026

## Acesso do professor e revisão final — IA-40

- Conta administrativa hospedada documentada somente no README, por pedido da
  equipe. E-mail/senha de avaliação não são credenciais de banco ou provedores.
- Teste HTTP real em 09/12/2026, no domínio público da Vercel: POST login 200,
  GET auth/eu 200, POST logout 200. Encerrada somente a sessão criada para o teste;
  nenhuma advertência, suspensão ou mudança de conta aplicada.
- Primeiro acesso de rede bloqueado pela sandbox; teste repetido com permissão
  do ambiente. Valores de senha/cookies não impressos nas saídas.
- Atualização dos seis Markdown nas duas branches, com revisão das afirmações
  antigas que ainda tratavam hospedagem como futura e das regras de credenciais.
  Mantida exceção limitada ao acesso acadêmico do README.
- Esta etapa prepara dois commits de título hospedagem, sem push/merge. Testes
  funcionais completos não foram repetidos: código, banco e migrações não mudaram.
  Upload, persistência após redeploy e fluxo completo da nuvem continuam pendentes.

- Revisão documental: seis Markdown por branch, 31 links locais válidos na feature
  e 28 na main; nenhum link quebrado. Credencial acadêmica presente somente no
  README; nenhum arquivo fora de docs alterado em relação à base de cada branch.
  Quebras de linha normalizadas e diff sem erros de whitespace.

## Histórico — documentação nas duas branches — IA-39

Pedido explícito de atualizar Markdown em main e feature/hospedagem. Cada branch
recebe um commit documental próprio, sem merge/push; tag de segurança intocada.
README e evidências de main distinguem seu código local (59 testes/cinco migrações)
das adaptações/testes de nuvem presentes somente na feature (72/seis migrações).
O histórico de upgrades aparece nas duas, indicando o alcance de cada versão.
Nenhum teste funcional é repetido por esta revisão de texto; validação documental
e comparação dos arquivos fora de docs são usadas para conferir a preservação.

## Ambientes local e hospedado — consolidação IA-38

| Cenário | Resultado efetivamente observado |
|---|---|
| Frontend hospedado | Vercel Ready no commit 7db2859; tela de login carregou em https://ferramenta-compartilhada.vercel.app/ |
| API hospedada | Render Live no b61be32; health/db retornou status ok/banco PostgreSQL |
| Autenticação na nuvem | Login administrativo funcionou; sessão permaneceu após recarregar a página |
| Consultas na nuvem | Aba administrativa listou o administrador; notificações carregaram estado vazio; perfil abriu |
| Foto na nuvem | Tentativa interrompida ao abrir seletor de arquivos por bloqueio da ferramenta de computador; envio não confirmado |
| Banco local | Contêiner saudável, 4 usuários, 6 ferramentas, 11 reservas, consulta somente leitura |
| Serviços locais | API /api/health/db e frontend 5173 HTTP 200; banco PostgreSQL acessível |
| Código preservado | Main e tag no remoto em 3904b50; feature/hospedagem em 7db2859, sem merge/force |
| Alcance do teste local | Executado com feature/hospedagem ativa; main não foi selecionada novamente |

Supabase recebeu estrutura nova e bootstrap administrativo, sem seed/reset ou
importação dos dados locais. Não há sincronização entre bancos. As contagens
acima são do Docker, não da nuvem, e representam a última consulta realizada.

**Pendente:** cadastro/logout e fluxo completo de reservas, avaliações, denúncias
e moderação na nuvem; envio/remoção de imagens; persistência após redeploy;
inspeção detalhada de cookies/headers/IP, primeira chamada após inatividade e
revisão em celular. Senha administrativa sofreu incidente de entrada e foi
orientada correção manual; conclusão ainda não confirmada. Nenhuma senha consta aqui.

**Revisão documental atual:** cinco documentos atualizados e histórico de upgrades
criado. Sem alteração funcional, migração ou nova execução da suíte nesta revisão.
As últimas evidências automatizadas são 72 testes completos no IA-36 e 10 de
hospedagem após a correção no IA-37. Conferidos seis Markdown, 29 links locais
válidos e diff sem erros de whitespace; isso não substitui testes de produção.

Os registros abaixo preservam checkpoints históricos. Seus itens pendentes devem
ser interpretados na data de cada etapa; o estado atual é a tabela acima.

## Histórico — implantação da API e correção do proxy Vercel — IA-37

- Render serviço ferramentacompartilhada-api em estado Live, commit b61be32,
  branch feature/hospedagem, plano Free. GET público `/api/health/db` retornou
  `{"status":"ok","banco":"PostgreSQL"}`. Seis migrações aplicadas sem reset/seed.
- Primeira inicialização falhou no bootstrap; após configurar DATABASE_SSL_CA
  com certificado oficial Supabase Root 2021, iniciou com TLS verificado.
- Vercel reconheceu feature/hospedagem/b61be32 como Production. Deploy falhou
  com `routes[1].transforms[0] missing required property args`. Correção usa
  referência nativa à variável de ambiente, sem serializar o valor do segredo.
- `node --env-file=.env --test test/hospedagem.test.js`: 10 testes aprovados,
  zero falhas; teste do config agora verifica referência/env e ausência do segredo.
  Suíte completa anterior: 72 aprovados. Sem alteração de rotas da API ou banco.
- Pacote oficial @vercel/config foi consultado para confirmar o formato nativo;
  instalação de inspeção removida. Nenhuma dependência nova mantida.
- Pendente: validar novo deploy Vercel, login/cookies, imagens e persistência real.

## Histórico — configuração dos provedores e chave Supabase — IA-36

- `npm.cmd test` no backend: **72 testes aprovados, zero falhas**. Mantidos os
  71 anteriores e acrescentado teste de prioridade/header da chave `sb_secret`.
  Integração HTTP/PostgreSQL de fotos e capas agora simula também o formato novo.
- SUPABASE_SECRET_KEY tem prioridade; enviada somente em `apikey`, sem Bearer.
  SUPABASE_SERVICE_ROLE_KEY permanece como fallback para instalações anteriores.
  Cache-Control de upload normalizado para `max-age=3600`. Sem dependência ou
  migração adicional; frontend inalterado desde seu último build aprovado.
- Sessões dos três provedores autenticadas pelo usuário. Projeto Supabase
  qvibokxntsfbldadvpjk existente na região us-east-1. Bucket `imagens` criado e
  conferido no painel: PUBLIC, 5 MB, image/jpeg, image/png e image/webp.
- Render em formulário de criação: Node, feature/hospedagem, backend,
  `npm ci --include=dev && npm run prisma:generate`, `npm run start:cloud`,
  plano Free, cinco variáveis não secretas, health `/api/health/db` e auto-deploy Off.
  Ainda não foi clicado o botão de deploy com credenciais completas.
- Vercel em importação do frontend/Vite; a seleção por URL de branch com barra
  foi ambígua. Não foi feito deploy com referência ambígua. Preparada seleção do
  commit exato da feature, com Branch Tracking a conferir antes da entrega.
- Falta conectar a senha do banco, preencher credenciais nos provedores,
  aplicar migrations remotas e validar API/frontend/Storage reais. Criar bucket
  não comprova ainda upload autenticado ou funcionamento completo na nuvem.

## Histórico — adaptação inicial de hospedagem (IA-34)

- Branch de trabalho: **feature/hospedagem**. main e a tag remota de segurança
  permanecem no commit **3904b50**, com autoria preservada. IA-34 implementou
  localmente; IA-35 autoriza o commit/push exclusivamente na nova branch.
  Nenhum merge ou deploy externo; os três painéis requerem login.
- `backend`: `npm.cmd test` → **71 testes aprovados, zero falhas**: 59 anteriores,
  nove de configuração/proxy/segurança e três de integração de Storage/RLS.
- `frontend`: `npm.cmd run build` → aprovado, 24 módulos. Configuração Vercel
  validada contra o schema oficial; Blueprint Render também conferido com seu
  schema oficial usando conversão restrita do subconjunto YAML presente no arquivo.
- `prisma:validate` aprovado; `db:deploy`/`db:status` confirmam **seis migrações**
  e banco atualizado. A sexta habilita RLS sem remover dados ou mudar modelos.
- Comparação por contagem e hash dos nove modelos com IDs antes/depois: mesmos
  **4 usuários, 5 categorias, 6 anúncios, 11 reservas, 2 avaliações de pessoa,
  1 de anúncio, 1 denúncia, 1 ação de moderação e 2 notificações**.
  A ação/notificações já existiam antes desta etapa. Sessões transitórias não
  entram nessa comparação; login/testes podem limpar sessões já expiradas.
- Arquivos de teste são exclusivos, removidos pelos próprios testes. Nenhuma
  migração/importação de dados para Supabase ou alteração dos arquivos .env locais.
- Auditoria final do frontend: **zero vulnerabilidades reportadas**. Nenhuma
  dependência nova foi mantida; lockfiles permanecem preservados.
- Revisão de entrega: 29 arquivos alterados/novos, cinco Markdown com 17 links
  locais válidos, diff de código consistente e nenhuma credencial local encontrada
  nos arquivos preparados. .env, uploads, dependências e gerados permanecem fora
  do Git. Consulta remota final confirmou main, feature/hospedagem e commit da
  tag em 3904b50; somente o diretório de trabalho contém as adaptações novas.
- Aviso de depreciação de `pg` já conhecido permanece, sem falha na suíte.

| Cenário novo | Evidência local |
|---|---|
| Produção inválida | Origem sem HTTPS/com caminho, segredo ausente, storage local ou configuração incompleta são rejeitados |
| Proxy/origem | Domínio exato aceito com segredo; domínio externo, sufixo forjado, cross-site e acesso direto sem segredo retornam 403 |
| IP do cliente | Header encaminhado somente após autenticar o proxy; valor inválido usa req.ip; segredo forjado rejeitado |
| Cookie | Produção mantém HttpOnly/Strict, acrescenta Secure e não define Domain |
| Banco | Runtime produção exige verificação TLS e não aceita downgrade por parâmetros da URL; local preserva conexão atual |
| Storage | Bytes, MIME e credencial enviados ao bucket configurado; remoção rejeita URL de outro projeto/bucket, query ou caminho inválido |
| Falha do provedor | 503 sem segredo/detalhes externos; nenhum fallback em disco e registro anterior preservado |
| Capa/foto remota | Upload, manutenção na edição, substituição, limpeza e remoção por HTTP/banco; terceiro não altera anúncio |
| RLS | Dez tabelas protegidas; proprietário mantém acesso da API; regras anteriores continuam passando |
| Memória scrypt | Duas derivações simultâneas em produção; terceira retorna 503, hashes distintos e senha continua válida |
| Vercel | Destinos HTTPS e configuração válidos; ausência de variáveis ou origem malformada interrompe configuração |

Refinamentos registrados: uma pasta vazia temporária da migração fez o Prisma
emitir P3015; removida somente essa pasta criada na etapa, mantido o SQL válido,
e nova execução confirmou seis migrações aplicadas. Não houve reset ou resolve
manual de migração. Pacote de configuração Vercel chegou a ser instalado, trouxe
alertas transitivos e foi removido; configuração final usa o formato nativo.

**Pendente na nuvem:** criar/configurar serviços e segredos, implantar a branch,
validar cadeia TLS real, permissões do bucket, cookies/headers/IP através da
Vercel, login/reload/logout, fluxo completo, primeira requisição após inatividade
e persistência após redeploy. Os testes de provedor usam simulação controlada;
não provam autenticação nem persistência de um projeto Supabase existente.
Revisão visual de edição de capa remota e celular continua pendente.

## Histórico — preparação do commit de perfil, reputação e administração — IA-32

Os cinco Markdown foram conciliados com a implementação: execução/uso no
README, requisitos/modelos/rastreabilidade na documentação-mestre, instruções
no AGENTS e prompts/decisões no registro de IA. RF-21–29 agora apontam para
código e testes. Referências a administrador adiado estão marcadas como históricas.

O commit `feat: adiciona perfil, avaliacoes, moderacao e notificacoes` reúne
código, três novas migrações, testes e documentação desde o login, com
Wendell-Aurelio como autor e Rafael como coautor explícito/committer.
O último remoto conferido continua em 0146f6a; preparação não executa push.

Esta revisão altera somente documentação e metadados de autoria. Os resultados
funcionais abaixo são da última implementação, IA-31: **59 testes aprovados**,
build React concluído e cinco migrações aplicadas. Não foram repetidos apenas
por causa da revisão documental. A aprovação visual completa permanece pendente.

Verificações da preparação: 14 links locais válidos nos cinco Markdown,
consistência do diff de código e revisão dos 44 arquivos incluídos; `.env`, uploads, dependências
e gerados permanecem ignorados. A busca nos arquivos preparados não encontrou
as senhas funcionais locais nem padrões de chaves privadas/tokens. Quebras de
linha de dois espaços intencionais nos Markdown foram preservadas.

## Histórico — administração e notificações (IA-31)

- `backend`: `npm.cmd test` → **59 testes aprovados, zero falhas**: 12 de
  administração/notificações e 47 anteriores. Build React aprovado.
- Schema validado, cliente gerado e quinta migração aplicada:
  `20261208200000_administracao_notificacoes`.
- Admin local criado por script com credenciais do ambiente; login e GETs de
  usuários/denúncias/notificações e logout passaram via proxy Vite na porta 5173.
- Dados anteriores preservados: 3 usuários comuns, 5 categorias, 6 anúncios,
  11 reservas, 2 avaliações de pessoas, 1 de anúncio e 1 denúncia. Acrescentado
  um administrador. Testes não aplicam decisões aos registros reais.
- Dados/penalidades/notificações exclusivos de teste são limpos por IDs;
  mensagens aos administradores de denúncias de teste também são removidas.
- Aviso pg conhecido permaneceu, sem falha; nenhuma dependência nova.
- Um teste novo inicialmente repetiu suspensão temporária sem enviar o prazo
  obrigatório e recebeu 400, corretamente. Teste corrigido para repetir pedido
  válido e conferir 409 do caso encerrado; suíte completa repetida e aprovada.

| Cenário | Evidência |
|---|---|
| Papel/permissão | Cadastro/perfil não promovem conta; comum 403, anônimo 401; mudança de papel no banco afeta sessão existente |
| Privacidade administrativa | Somente ADMIN lê usuários/denúncias/histórico; sem hash de senha ou token nas respostas |
| Reservas/avaliações | Notificações aos participantes/destinatário correto, na mesma transação; reenvio inválido não duplica |
| Leitura de notificações | Apenas destinatário; idempotência, leitura coletiva restrita e paginação |
| Advertência | Motivo obrigatório, auditoria, notificação com motivo e manutenção do acesso |
| Temporária | Revogação, motivo/prazo no login, ocultação do catálogo e rejeição de novos pedidos |
| Permanente/reativação | Bloqueio até decisão de reativar; conta administrativa protegida |
| Expiração | Prazo passado permite login automaticamente e aparece ativo no filtro, mantendo histórico |
| Denúncias | Análise, resolução sem penalidade, improcedência, advertência e suspensões com motivo/aviso |
| Alvo/concorrência | Corpo não troca denunciado; duas decisões finais simultâneas retornam 200/409 e geram uma penalidade |
| Motivo/data inválidos | Nenhuma ação/notificação persistida |

Pendente: revisão visual completa das abas Administração/Notificações, formulários,
contador/polling e celular. Verificação funcional realizada por API e pelo proxy;
nenhuma suspensão/advertência foi aplicada à conta real aberta no navegador.

## Avaliações e denúncias — etapa anterior

- `backend`: `npm.cmd test` → **47 testes aprovados, zero falhas**, incluindo
  dez novos de reputação e os 37 anteriores. Build React aprovado.
- Schema válido, cliente gerado e migração adicional
  `20261208180000_avaliacoes_denuncias` aplicada; nenhuma migração anterior editada.
- Preservação conferida por IDs e hashes: mesmos dados de 3 usuários,
  5 categorias, 6 anúncios e 10 reservas. Após a limpeza dos testes: zero
  avaliações de pessoa/anúncio e zero denúncias no banco real, sem notas fictícias.
- Catálogo com estados sem avaliações e painéis Avaliações recebidas/Minhas
  denúncias no perfil foram inspecionados no Chrome. Registro/envio e médias
  foram testados por HTTP; nenhuma avaliação/denúncia foi submetida na conta aberta.
- Aviso pg conhecido permaneceu, sem falha. Nenhuma dependência instalada.
- Naquele checkpoint, perfil e reputação estavam sem commit/push e administração
  ainda não existia. A etapa IA-31 acima registra sua implementação posterior.

| Cenário | Evidência |
|---|---|
| Autenticação/participação | Anônimo 401; terceiro 403; alvo e autor adulterados no corpo não são aceitos como identidade |
| Estado da reserva | Avaliação somente concluída; denúncia possível por ambos em pendente/aprovada/recusada/cancelada/concluída |
| Usuários/aluguel/empréstimo | Avaliação mútua uma por participante/reserva, com alvos derivados pelo servidor |
| Anúncio | Somente solicitante; independente da avaliação de pessoa; ferramenta do corpo não troca o alvo |
| Nota/comentário | Inteiros 1–5; 0/6/fracionário/string/null rejeitados; comentário até 500, branco vira nulo; CHECK rejeita nota 6 no banco |
| Médias distintas | Notas 5/4/5 resultam em média 4,7 da pessoa; notas 1 do anúncio ficam separadas |
| Privacidade | Listas de avaliações incluem apenas nome/foto/id do autor; denúncia só aparece para quem enviou |
| Denúncias | Motivo/descrição validados; denunciado e status não são escolhidos pelo cliente; média da pessoa preservada |
| Duplicidade/concorrência | Uma avaliação por pessoa/reserva, uma de anúncio por reserva e uma denúncia por denunciante/reserva; pares simultâneos retornam 201/409 |
| Paginação/inativo | Dez avaliações por página; anúncio desativado conserva histórico com acesso por dono/solicitante, sem exposição a terceiros |
| Administração adiada naquele checkpoint | PATCH de denúncia inexistente retorna 404; usuário comum não modera nem altera status; API administrativa posterior documentada na etapa IA-31 |

Ainda pendente: revisão visual completa de envio de estrelas/comentários,
formulário de denúncia, paginação com registros reais e celular. Esses fluxos
foram verificados pela API em dados de teste exclusivos; não equivalem à
aprovação manual da dupla. A cobertura administrativa posterior está na etapa IA-31.

## Meu perfil — etapa anterior

- `backend`: `npm.cmd test` → **37 testes aprovados, zero falhas**: nove de
  perfil e 28 anteriores. `frontend`: `npm.cmd run build` aprovado.
- Schema validado, cliente Prisma 7.10.1 gerado e migração
  `20261208150000_perfil` aplicada, acrescentando somente fotoUrl opcional.
- Comparação de IDs e hashes dos dados anteriores à migração: 3 usuários,
  5 categorias, 6 anúncios e 10 reservas preservados. Dados dos testes foram
  removidos por IDs exclusivos; arquivos removidos são somente os dos testes.
- Inspeção da tela Meu perfil no Chrome: aba, dados pessoais, foto/iniciais,
  área sem avaliações e formulário de alteração de senha presentes.
  Navegador integrado indisponível; observação feita pelo controle nativo.
- Alterações/senhas/fotos foram verificadas por HTTP; nenhuma mudança foi
  feita pela automação na conta real aberta no navegador.
- Aviso conhecido do pg permanece, sem falhas. Nenhuma dependência instalada.
- Naquele checkpoint, a melhoria ainda não tinha commit/push; login/cadastro
  anteriores já estavam publicados no commit 0146f6a, conforme IA-28.

| Cenário de perfil | Resultado observado |
|---|---|
| Sessão obrigatória e resposta segura | GET/PUT/senha/foto rejeitam anônimo; resposta sem hash/token e sem nota inventada |
| Propriedade e campos permitidos | Corpo com outro ID não altera outra conta; nota/fotoUrl/senhaHash não são editáveis por PUT de dados |
| Dados e normalização | Nome/telefone normalizados; auth/eu reflete o nome salvo |
| Campos inválidos/duplicidade | 400/409 preservam dados e sessão; e-mail único sem diferenciar caixa |
| Troca de e-mail | Exige senha atual, muda login, revoga sessões antigas e mantém a nova |
| Troca de senha | Confirmação e regra 8–100; nova senha autentica e antiga falha; sessões anteriores revogadas |
| Foto | Bytes servidos corretamente, mantida ao editar dados, substituída/removida com limpeza do arquivo anterior |
| Upload inválido | Arquivo ausente, tipo/conteúdo inválido, acima de 5 MB e múltiplos arquivos rejeitados |
| Uploads simultâneos | Apenas a última foto continua referenciada e disponível; arquivo anterior removido |

Pendente no navegador: salvar/cancelar dados, prévia/upload/remoção da foto,
trocas de e-mail/senha e conferência em celular. Esses comportamentos têm
cobertura de API; a inspeção visual não equivale a execução manual completa.

## Autenticação — resultado da etapa anterior

- `backend`: `npm.cmd test` → **28 testes aprovados, zero falhas**.
- `frontend`: `npm.cmd run build` → aprovado.
- Prisma: schema válido, cliente 7.10.1 gerado e migração adicional de autenticação aplicada.
- Mesmos IDs de 2 usuários, 6 anúncios e 10 reservas antes/depois da migração,
  provisionamento e testes; nenhum volume ou registro existente removido.
- Ana e Bruno autenticaram pelo proxy Vite; seus anúncios respeitam a conta
  da sessão e o cookie revogado no logout deixa de acessar o catálogo.
- Dez testes de autenticação em `backend/test/autenticacao.test.js`; testes anteriores
  do marketplace passaram a cadastrar contas e usar cookies reais.
- Aviso conhecido do driver pg permaneceu, sem falha dos testes.
- Telas de login/cadastro e alternância entre elas inspecionadas visualmente no
  Chrome na porta 5173 via skill computer-use. O acesso pelo host de navegador
  dedicado estava indisponível. Sem submissão de login/cadastro pela interface;
  esses comportamentos foram validados por HTTP. Celular permanece pendente.
- Processos temporários em 3001/5174 encerrados e sem resposta HTTP ao final;
  frontend original 5173 e health/db original 3000 responderam 200; consulta
  anônima a auth/eu pelo frontend retornou 401, conforme esperado.

| Autenticação | Resultado observado |
|---|---|
| Cadastro completo | 201, e-mail normalizado, telefone sem máscara, sessão criada |
| Campos inválidos e senha fora de 8–100 caracteres no cadastro | 400; duplicidade de e-mail retorna 409 |
| Fronteiras da senha | 8 e 100 caracteres permitem cadastro e login; 7 e 101 são rejeitados. Mensagem informa somente o mínimo de 8; máximo não é divulgado. |
| Armazenamento de senha/sessão | scrypt com salt; banco guarda hash do token; respostas não expõem hash/senha |
| Senha incorreta, e-mail ausente e conta antiga sem senha | 401 com mensagem genérica |
| Login e rotação | Nova sessão válida; cookie anterior deixa de autenticar |
| Header demo e acesso anônimo | Header não autentica nem troca identidade; catálogo e rotas privadas exigem sessão |
| Cadastro/login/logout de outro site | Origin divergente e Sec-Fetch-Site cross-site retornam 403 |
| Logout e expiração | Revogam/rejeitam cookie, com remoção da sessão correspondente |
| Muitas tentativas | Após limite compartilhado de 30/IP/15 min, HTTP 429 com Retry-After |

Revisão restante: cadastro/login/logout completos no navegador, atualização de
página mantendo sessão, retorno visual ao login após expiração, mensagens de
erro e layout em celular. A inspeção das duas telas não equivale à aprovação
manual de todos os fluxos abaixo pela dupla.

## Histórico — preparação do commit de login (IA-26) — 08/12/2026

O commit reúne a implementação testada e os cinco documentos de docs, com autoria
de Wendell-Aurelio por solicitação da equipe. Os resultados de 28 testes e build
acima correspondem à última alteração funcional (IA-25); a etapa IA-26 revisa
somente documentação, prompts e metadados de autoria, sem modificar o código.
Testes funcionais não são repetidos apenas para registrar essa autoria.
Na preparação, links locais dos cinco Markdown e consistência do diff foram
conferidos. Os 23 caminhos alterados/novos foram revisados sem encontrar padrões
de credenciais locais; .env, uploads, dependências e arquivos gerados são ignorados.
As quebras de linha intencionais dos Markdown foram preservadas.
O registro de preparação e a distinção entre autor e execução estão no IA-26.

## Histórico do MVP — 10/11/2026

Os resultados abaixo preservam a verificação anterior, quando havia perfis demo.
Para o total e a autenticação atuais, usar a seção de 08/12/2026 acima.

## Resultado observado

- `backend`: `npm.cmd test` → 18 testes aprovados, 0 falhas, após inclusão de
  categoria digitada e upload de capa.
- Correção posterior de inicialização: `node --test test/server.test.js` → 1 teste
  de regressão aprovado; porta ocupada não anuncia API disponível. Esse teste
  já está incluído no total de 18 do comando geral, não é um 19º teste.
- `frontend`: `npm.cmd run build` → sucesso.
- Preparação para GitHub: suíte completa de 18 testes e build novamente
  aprovados antes do primeiro envio autorizado, sem novos erros. Aviso pg conhecido mantido.
- HTTP via Vite: HTML, três SVGs, categorias, perfis e catálogo acessíveis.
- Seed executado duas vezes: 2 perfis, 4 categorias e 3 anúncios.
- Após reiniciar PostgreSQL: API reconectou e os 3 anúncios permaneceram no catálogo.
- Aviso conhecido de depreciação do driver pg em transações, sem falha dos testes.
- As portas temporárias 3001/5174 foram usadas na verificação para preservar
  os processos existentes do estudante. Processos próprios encerrados ao final.

## Matriz da documentação-mestre

“API aprovada” indica teste automatizado de integração com PostgreSQL, não uma
inspeção visual da interface. As novas telas ainda precisam do ensaio manual.

| Cenário | Resultado / evidência |
|---|---|
| T-01 Cadastro pago com endereço | API aprovada; registro criado no PostgreSQL e localizado pela busca. |
| T-02 Empréstimo gratuito | API aprovada: preço nulo no anúncio, reserva total zero. |
| T-03 Preço ausente/inválido | API aprovada para zero, negativo e excesso de casas; ausência é validada pelo mesmo serviço. |
| T-04 Endereço ausente | API aprovada para bairro/cidade vazios. |
| T-05 Endereço público | API aprovada: catálogo/detalhes omitem campos completos; aprovada revela ao solicitante. |
| T-06 Diárias inclusivas | API aprovada: 3 dias × R$ 15,50 = R$ 46,50. |
| T-07 Gratuito mesma data | API aprovada: pendente com total zero. |
| T-08 Gratuito duas datas | API aprovada: HTTP 400. |
| T-09 Datas invertidas | API aprovada: HTTP 400; também testadas data inválida e passada. |
| T-10 Reserva própria | API aprovada: HTTP 403. |
| T-11 Pendentes sobrepostos | API aprovada: dois pedidos criados. |
| T-12 Aprovação conflitante | API aprovada no teste concorrente: uma aprovada, outra HTTP 409 e pendente. |
| T-13 Aprovações simultâneas | API aprovada: requisições paralelas produzem exatamente uma APROVADA. |
| T-14 Sem sobreposição | API aprovada: ambas aprovadas. |
| T-15 Recusa | API aprovada: RECUSADA, sem permitir aprovação posterior. |
| T-16 Cancelamento | API aprovada: somente solicitante cancela pendente. |
| T-16b Cancelar aprovada | API aprovada para proprietário e solicitante; terceiro rejeitado; histórico preservado e outro pedido sobreposto pode ser aprovado após cancelamento. Estados finais são rejeitados. |
| T-17 Conclusão | API aprovada: conclusão de reserva do dia preserva histórico; futura é rejeitada. |
| T-18 Reiniciar processos/banco | Anúncios persistiram após reinício real do PostgreSQL; ensaio completo com reservas e reinício de todos os processos ainda pendente. |
| T-19 Desativada | API aprovada: detalhes públicos 404; novas reservas/aprovações 409; histórico preservado. |
| T-20 API indisponível na interface | Indicador antigo foi removido a pedido do estudante. Painéis/formulários mantêm mensagens de erro, e falha inicial oferece Tentar novamente; validação visual pendente. |

## Limites e execução segura dos testes

Testes adicionais de anúncio: nova categoria criada/reutilizada com normalização,
edição e filtro; upload PNG servido com os mesmos bytes; preservação na edição
sem arquivo, substituição e remoção da capa antiga; rejeição de tipo/conteúdo
inválidos, arquivo acima de 5 MB e múltiplas capas. Testes limpam apenas os
arquivos enviados por eles. Build do frontend passou; prévia e seletor de
arquivo ainda precisam de conferência manual no navegador.

Os testes criam perfis, categoria e anúncios identificados por UUID e apagam
apenas esses registros ao final. Não utilizam os anúncios da apresentação nem
removem volumes. É necessário banco migrado e `backend/.env` configurado.
O teste de relações usa transação revertida; o teste HTTP verifica gravações
reais e faz limpeza dos seus próprios dados em `after`.

O controle automatizado do Chrome foi interrompido pela ferramenta porque não
conseguiu determinar a URL atual com confiança para aplicar sua política.
Nenhum novo fluxo visual foi declarado aprovado a partir dessa tentativa.

Para concluir a validação manual: usar o checklist ao final deste documento e
conferir carregamento, estados vazios, mensagens de erro, troca de perfil, edição,
reserva, decisões e tamanho de celular. Registrar data e resultado após executar.

## Testes técnicos de interrupção — 10/11/2026

Executados por HTTP e pela função de requisição do frontend, sem declarar
inspeção visual do navegador. API/Vite temporários nas portas 3001/5174 foram
usados para a queda da API, preservando os terminais existentes em 3000/5173.
O PostgreSQL real do projeto foi brevemente parado e restaurado, sem remover volume.

| Condição | Resultado observado |
|---|---|
| API temporária desligada | HTML do Vite 200; consulta ao catálogo pelo proxy 502; função do cliente gera “Não foi possível carregar os dados. Tente novamente em instantes.” |
| PostgreSQL parado | HTML 200; health básico da API 200; health/db 503; catálogo 500 com erro da API. |
| PostgreSQL restaurado | Contêiner saudável; cinco IDs de anúncios anteriores preservados e catálogo acessível. |
| Final do teste | API 3000, frontend 5173 e health/db responderam 200; cópias temporárias encerradas. |

A primeira comparação de persistência usou uma lista JSON sem enumerar cada
registro no PowerShell e gerou um falso alerta. Após corrigir a coleta dos IDs,
o teste de parada/restauração foi repetido e confirmou os cinco IDs preservados.
O primeiro teste de proxy esperava 500, mas a versão usada retornou 502; ajustada
a expectativa do procedimento, sem alterar a aplicação ou ocultar o resultado.
Esses testes não substituem o ensaio manual completo de T-18/T-20.

## Registro manual da dupla — a preencher após execução

Não preencher responsável, data ou aprovação retroativamente sem evidência.
O relato do estudante sobre o indicador de API indisponível já foi registrado
no IA-12; não equivale à aprovação de todas as novas telas.

| Verificação | Situação | Responsável / data / evidência |
|---|---|---|
| Catálogo e filtros no navegador | Pendente de registro formal | — |
| Criar/editar anúncio e endereço obrigatório | Pendente de registro formal | — |
| Outra categoria e prévia/troca da capa | Pendente de registro formal | — |
| Reserva paga, gratuita e conflito de aprovação | Pendente de registro formal | — |
| Cancelamento de aprovada nos dois perfis | Pendente de registro formal | — |
| Concluir devolução e consultar histórico | Pendente de registro formal | — |
| Estados vazios/erro e largura de celular | Pendente de registro formal | — |
| Reiniciar todos os processos com anúncio e reserva persistidos | Pendente de ensaio completo | — |

A rastreabilidade entre requisitos, arquivos e testes automatizados está na
seção 19 da [documentação-mestre](DOCUMENTACAO_MESTRE.md).
