# FerramentaCompartilhada — Documentação-mestre do projeto

**Subtítulo:** Especificação funcional e técnica, registro das decisões, plano de desenvolvimento e contexto para agentes de IA  
**Versão:** 2.0 — ambientes local e hospedado
**Atualização:** 09/12/2026
**Situação atual:** ambientes local e hospedado disponíveis, com bancos independentes. Site público https://ferramenta-compartilhada.vercel.app/, frontend Ready em 7db2859 e API Live em b61be32 na última verificação. Código da main e tag preservam a base 3904b50; IA-39 autoriza commits somente documentais nas duas branches, sem merge/push. Código de nuvem somente em feature/hospedagem. Login administrativo, sessão após reload e consultas básicas verificados; upload e ensaio completo ainda pendentes. TESTES.md delimita evidências.
**Disciplina:** Laboratório de Programação, Ciência da Computação, UNIFACVEST  


> **LEIA PRIMEIRO — PARA AGENTES DE IA.** Este é o documento de referência do produto e de sua engenharia. Consulte o estado atual no cabeçalho, a retomada na seção **18**, a rastreabilidade na seção **19** e as funcionalidades atuais nas seções **20–23**. A seção **2.3** preserva um checkpoint histórico anterior à implementação, não o estado atual. O código do MVP já existe: não recrie backend, frontend ou banco. Resultados de testes estão em `TESTES.md`; prompts, erros e decisões da IA em `DOCUMENTACAO_IA.md`, nesta mesma pasta docs. Referências históricas aos Markdown na raiz correspondem à organização anterior. Preserve os requisitos e diferencie implementação, teste automatizado, relato do estudante e validação manual pendente.

---

## 1. Contexto acadêmico, objetivo e restrições

O trabalho é uma atividade de **Engenharia de Software com auxílio de IA**. O professor quer avaliar não só código, mas criatividade na definição do problema, especificação de requisitos, escopo, prototipação, decisões de arquitetura, organização em equipe, versionamento e revisão crítica do código gerado por agentes de IA.

### 1.1 Exigências do edital

| Item | Exigência | Decisão do projeto |
|---|---|---|
| Equipe | Exatamente 2 participantes | Trabalho em dupla, com responsabilidades compartilhadas |
| Backend | Node.js + Express | Adotado; **nodemon** no ambiente de desenvolvimento |
| Node.js | Versões 22.x a 24.x | Priorizar **Node.js 24.x** compatível |
| Frontend | Framework/biblioteca moderna | **React + Vite** |
| Banco | PostgreSQL via Docker e Docker Compose | **PostgreSQL 16** em contêiner |
| PostgreSQL | Versão 15 ou 16 | Utilizar 16 |
| ORM | Prisma recomendado | **Prisma 7.10.1**, conforme exigência do AGENTS e versão fixada no projeto |
| Versionamento | Repositório GitHub; commits que mostrem evolução | Git + GitHub, commits pequenos e descritivos |
| Gestão | Quadro visual Kanban | **Exigido no edital; estudante decidiu adiar por enquanto**, não dispensar definitivamente |
| Inteligência artificial | Uso permitido; documentação crítica obrigatória | `DOCUMENTACAO_IA.md` com prompts, iterações e decisões |
| Execução | Rodar localmente na apresentação | Frontend + backend + PostgreSQL funcionando no computador |
| Prazo | 09/11/2026 no edital | Data original já passada; confirmar orientação atual com o professor |
| Apresentação | 10 minutos | Demonstração principal de ponta a ponta |

O edital também espera um `README.md`, um `.gitignore`, um `docker-compose.yml` e o arquivo **obrigatório `DOCUMENTACAO_IA.md`**, além de documentação em Markdown. O código e o histórico de desenvolvimento devem estar no GitHub.

### 1.2 O que será avaliado

1. **Criatividade e escopo:** originalidade do domínio e requisitos coerentes.
2. **Engenharia e gestão:** divisão de responsabilidades, Git, Kanban e boas práticas.
3. **Documentação analítica:** registro e avaliação crítica de como a IA ajudou.
4. **Execução técnica:** sistema rodando localmente com banco, Node e interface.

**Não há pesos numéricos informados no documento-base.** O professor prevê uma segunda parte do trabalho depois da apresentação, mas **aqui o escopo cobre a primeira entrega**.

---

## 2. Histórico da ideia e decisões já tomadas

### 2.1 Origem da proposta

A equipe buscava um projeto **diferente de sistemas tradicionais** (estoque, biblioteca, simples cadastros), **criativo, apresentável e não excessivamente difícil**. Foram discutidas alternativas como museu digital, cápsula do tempo, votação de ideias, radar de problemas, missões educativas e comparação de alternativas.

A ideia escolhida foi **FerramentaCompartilhada**, uma plataforma de **economia colaborativa** para disponibilização de ferramentas entre vizinhos. O modelo preserva a relação **Categoria 1:N Ferramentas**, semelhante ao exercício de Produto e Categoria citado nas diretrizes, mas coloca essa estrutura num problema de comunidade.

### 2.2 Evolução da proposta

1. **Conceito inicial:** usuários anunciam furadeiras, escadas, cortadores de grama etc. para **aluguel ou empréstimo** entre vizinhos.
2. **Melhoria de experiência:** catálogo com pesquisa, filtros, detalhes, fotos, categorias, bairro e painel do proprietário.
3. **Fluxo de reservas:** datas de retirada/devolução, cálculo de diárias, aprovação/recusa pelo dono, status e prevenção de conflitos.
4. **Regra acrescentada pelo grupo:** o **empréstimo gratuito tem duração máxima de 1 dia**; na versão inicial, isso significa **retirada e devolução na mesma data**.
5. **Regra acrescentada pelo grupo:** **endereço completo é obrigatório no cadastro do anúncio**.
6. **Decisão de exposição de dados:** por prudência, exibir publicamente só **bairro e cidade**, deixando o endereço completo visível apenas ao proprietário e ao solicitante de reserva aprovada. No MVP, usar **dados fictícios de demonstração**, pois não há autenticação real.
7. **Estratégia de desenvolvimento:** planejamento explícito primeiro; construção por módulos, validação a cada etapa e IA como assistente revisado pela dupla.

### 2.3 Checkpoint histórico em 10/11/2026 — antes da implementação

**Fonte deste checkpoint:** relato do estudante no diálogo, **não uma inspeção remota do computador ou do GitHub**. Não tratar itens sugeridos como itens já executados.

| Área | Situação | Evidência ou limite do que sabemos |
|---|---|---|
| Ideia e requisitos | **Definidos** | Modelo colaborativo, aluguel pago, empréstimo gratuito de apenas um dia, endereço obrigatório, reservas sujeitas a aprovação e prevenção de conflitos |
| Repositório no GitHub | **Criado, conforme o estudante** | Nome/endereço exato e conexão do Git local ao remoto ainda **não verificados**; não há confirmação de primeiro commit ou `push` |
| Pasta local | **Criada, conforme comandos executados** | `C:\FerramentaCompartilhada` |
| Pastas existentes relatadas | **`backend/` e `docs/`** | Criadas com `mkdir backend, docs`; não presumir conteúdo interno |
| VS Code | **Pasta aberta via `code .`** | O estudante relatou organização da pasta no editor |
| WSL | **Configurado para WSL 2** | `wsl --status` informou distribuição padrão `docker-desktop` e versão padrão 2; aviso sobre WSL 1 não impede o uso do WSL 2 |
| Docker Desktop | **Instalado na pasta do usuário** | Teste de localização por usuário retornou `True`, e o comando `docker --version` passou a mostrar uma versão |
| Funcionamento de contêineres | **Ainda não confirmado** | Não foi apresentado resultado de `docker run hello-world` nem `docker compose ps` |
| Arquivos da raiz (`README.md`, `.gitignore` etc.) | **Planejados; criação não confirmada** | Foram fornecidas instruções, mas não há confirmação dos arquivos no disco ou GitHub |
| Estrutura interna do backend (`src/`, `routes/` etc.) | **Não iniciada, segundo o estudante** | Ele parou antes de configurar as pastas internas e dependências do backend |
| Frontend React/Vite | **Não iniciado, segundo o estudante** | Não há confirmação de pasta `frontend/`, `npm create vite` ou página React funcionando |
| Express, Prisma, PostgreSQL no Compose, migrations e funcionalidades | **Não implementados/testados** | Sem evidência de código, API ou banco de dados já executados |
| Kanban | **Adiado por escolha do estudante** | Continua constando como requisito obrigatório do edital; não declarar como cumprido |

**Último ponto confirmado de execução do projeto:**

```powershell
cd C:\
mkdir FerramentaCompartilhada
cd FerramentaCompartilhada
mkdir backend, docs
code .
```

**Ponto exato em que o estudante pediu para parar:** antes de configurar a estrutura interna de `backend/` e antes de criar o `frontend/` com React/Vite. É possível que ele tenha criado algum arquivo de orientação no VS Code, mas **isso não foi confirmado**. O próximo agente deve perguntar apenas pelo estado real de arquivos se isso for necessário para evitar sobrescrita, ou verificar a árvore local se tiver acesso.

**Atenção ao prazo:** o edital indicava apresentação em **09/11/2026**. Esta atualização é de **10/11/2026**; não presumir prorrogação, entrega realizada ou nova data.

---

## 3. Visão do produto

**Nome:** FerramentaCompartilhada  
**Slogan proposto:** *Compartilhe mais. Compre menos.*  
**Categoria:** marketplace comunitário de ferramentas (protótipo acadêmico).  
**Objetivo:** permitir que pessoas de uma mesma região anunciem ferramentas pouco utilizadas e que outras solicitem seu **aluguel por diária** ou **empréstimo gratuito**, com organização simples das reservas.

### 3.1 Problema que resolve

Muitas pessoas precisam de uma furadeira, escada ou cortador de grama poucas vezes ao ano. Comprar um equipamento pode ser caro e desnecessário. Ao mesmo tempo, há ferramentas paradas em residências próximas. A aplicação conecta oferta e demanda de forma organizada.

### 3.2 Papéis no sistema

- **Visitante:** acessa login ou cadastro; precisa entrar para acessar o marketplace.
- **Proprietário:** cadastra, edita e desativa anúncios próprios; aprova ou recusa solicitações; acompanha suas ferramentas.
- **Solicitante:** consulta ferramentas, escolhe datas, envia pedidos, acompanha status e cancela quando permitido.

Uma mesma conta pode anunciar e solicitar reservas. Desde 08/12/2026, a identidade
vem de login com e-mail e senha, mantido por sessão no servidor; o seletor demo foi removido.

### 3.3 Proposta de identidade visual

Interface limpa, responsiva e confiável; paleta sugerida com **verde** como cor de destaque, branco e cinza neutro; cartões com foto da ferramenta, título, preço ou selo **Grátis**, bairro/cidade e indicação do status. Layout responsivo para notebook e celular. A paleta é sugestão, não requisito obrigatório.

---

## 4. Escopo da primeira entrega (MVP)

### 4.1 O que PRECISA existir

- Catálogo de ferramentas, pesquisa e filtros por **nome, categoria, bairro e modalidade** (paga/gratuita).
- Visualização dos detalhes da ferramenta.
- Cadastro de ferramentas com proprietário, categoria existente ou digitada em Outra categoria, descrição, uma capa enviada ou ilustração, endereço obrigatório, tipo de oferta e preço quando pago. Categoria digitada e upload simples autorizados pelo estudante em 10/11/2026.
- Edição e desativação de anúncios pelo proprietário.
- Cadastro/login reais e duas contas completas de teste para validar o fluxo entre duas pessoas.
- Solicitação de reserva com data de retirada e devolução.
- Regra de **mesma data** para modalidade gratuita.
- Cálculo de diárias e valor total para modalidade paga.
- Aprovação/recusa pelo proprietário.
- Consulta de reservas próprias e recebidas, com status.
- Bloqueio de aprovação de períodos conflitantes para a mesma ferramenta.
- Persistência PostgreSQL, API Express, interface React e execução local.
- Repositório GitHub, Kanban, `README.md` e documentação da IA.

### 4.2 Melhorias desejáveis apenas se o MVP estiver pronto

Calendário com destaque visual de dias já ocupados; cartões de indicadores comunitários; favoritos; avaliações após utilização; tela de estatísticas. Essas melhorias **não podem comprometer** os testes nem a entrega. Uma versão inicial pode usar um seletor de datas simples (dois campos) e mensagens de indisponibilidade.

### 4.3 Fora do escopo nesta entrega

Pagamento real/Pix, chat em tempo real, notificações por email/SMS, GPS em tempo real, frete, contratos eletrônicos, seguro/caução, login com Google, upload avançado de imagens, infraestrutura em nuvem e uso de IA embutida como recurso do próprio produto. Não criar dependência de serviço externo para a demonstração.

---

## 5. Regras de negócio — referência obrigatória

| Código | Regra | Comportamento esperado |
|---|---|---|
| RN-01 | Modalidades | Toda ferramenta possui **ALUGUEL** ou **EMPRESTIMO**. |
| RN-02 | Gratuidade | Em `EMPRESTIMO`, o valor é **R$ 0,00** e não há cobrança por diária. |
| RN-03 | Limite gratuito | Em `EMPRESTIMO`, `dataRetirada` **deve ser igual** a `dataDevolucao`. |
| RN-04 | Preço pago | Em `ALUGUEL`, `precoDiaria` é obrigatório, positivo e expresso em reais. |
| RN-05 | Contagem de diárias | Datas são **inclusivas**: dias = `(dataDevolucao − dataRetirada) + 1`. |
| RN-06 | Cálculo do total | Aluguel: `total = dias × precoDiaria`; empréstimo: `total = 0`. O servidor é a autoridade. |
| RN-07 | Datas válidas | Devolução não pode ser anterior à retirada; retirada não pode estar no passado conforme a data local configurada. |
| RN-08 | Endereço obrigatório | Rua, número (ou indicação válida sem número), bairro, cidade, UF e CEP são armazenados no anúncio; complemento é opcional. |
| RN-09 | Privacidade do endereço | No catálogo público, mostrar **somente bairro e cidade**; endereço completo apenas ao dono e a quem tiver **reserva aprovada** da ferramenta. |
| RN-10 | Proprietário | Um usuário não pode solicitar reserva de ferramenta anunciada por ele próprio. |
| RN-11 | Reserva inicial | Novo pedido começa em **PENDENTE** e não bloqueia automaticamente o calendário. |
| RN-12 | Aprovação | Somente o proprietário pode aprovar ou recusar pedidos **PENDENTES**. |
| RN-13 | Conflito | Não podem existir duas reservas **APROVADAS** da mesma ferramenta com períodos que se sobreponham. |
| RN-14 | Concorrência | Verificação de disponibilidade e aprovação devem ocorrer atomicamente no PostgreSQL, para evitar duas aprovações simultâneas. |
| RN-15 | Status finais | Recusas e cancelamentos não ocupam datas. Reservas concluídas permanecem no histórico. |
| RN-16 | Cancelamento | Solicitante cancela pedido PENDENTE. Solicitante ou proprietário pode cancelar reserva APROVADA. A reserva passa a CANCELADA, preserva histórico/valores e libera as datas. Estados finais não podem ser cancelados. Regra ampliada por solicitação expressa do estudante em 10/11/2026. |
| RN-17 | Anúncio indisponível | Ferramentas desativadas não aceitam novas reservas e deixam de aparecer no catálogo público, preservando o histórico. |
| RN-18 | Pagamentos | O sistema **informa valores**, mas **não processa pagamentos**. Entrega e eventual pagamento são combinados fora da plataforma. |

### 5.1 Definição precisa de datas

Nesta primeira versão, trabalharemos com **datas sem horário** (formato `AAAA-MM-DD`) e com o fuso de referência **America/Sao_Paulo** para validar “hoje”. Não existirá reserva por hora nem devolução em horários específicos.

Exemplos: aluguel de **10 a 12 de novembro = 3 diárias**; empréstimo gratuito com retirada **10/11** e devolução **10/11 = permitido**; empréstimo de **10/11 a 11/11 = rejeitado**.

Fórmula de sobreposição inclusiva, para uma reserva candidata `N` e outra aprovada `A`:

```text
conflito = (N.inicio <= A.fim) E (N.fim >= A.inicio)
```

Pedidos **PENDENTES** podem se sobrepor entre si. A checagem definitiva ocorre no momento da **APROVAÇÃO**, não apenas no momento de solicitar. Se houver conflito, a aprovação é recusada e o pedido permanece pendente até que seja recusado, cancelado ou ajustado por uma funcionalidade futura.

### 5.2 Ciclo de vida da reserva

```text
SOLICITAR -> PENDENTE
                |---- APROVAR (sem conflito) ---> APROVADA ---> CONCLUIDA
                |---- RECUSAR -----------------> RECUSADA
                |---- CANCELAR ----------------> CANCELADA

APROVADA ---- CANCELAR (proprietário ou solicitante) ----> CANCELADA
```

No MVP, **CONCLUIDA** será marcada pelo proprietário após a devolução; ela continua no histórico. Reservas concluídas referem-se a utilização já encerrada e não devem causar bloqueio de novos períodos futuros. O backend valida quem executa cada transição. **Não permitir mudanças arbitrárias de status** enviadas diretamente pelo frontend.

### 5.3 Segurança e evolução funcional

O login real foi autorizado e implementado em 08/12/2026. Regras de propriedade
continuam validadas no backend, usando somente a conta da sessão. Listagens e
detalhes do catálogo não retornam endereço completo. Dados das contas de teste
são fictícios. Hospedagem pública foi acrescentada posteriormente; arquitetura
e separação de ambientes estão na seção 24, com limites de validação em TESTES.md.

---

## 6. Requisitos funcionais e critérios de aceitação

| ID | Requisito | Critério verificável de aceitação |
|---|---|---|
| RF-01 | Listar ferramentas ativas | Catálogo exibe registros armazenados no PostgreSQL, mesmo após reiniciar servidor. |
| RF-02 | Pesquisar/filtrar | Busca por texto e filtros retornam apenas itens correspondentes. |
| RF-03 | Visualizar detalhes | Exibe título, descrição, categoria, preço ou Grátis, foto e bairro/cidade. |
| RF-04 | Cadastrar anúncio | Rejeita ausência de campos obrigatórios e grava anúncio válido. |
| RF-05 | Editar próprio anúncio | Alterações válidas são persistidas e exibidas no catálogo. |
| RF-06 | Desativar anúncio | Anúncio desativado deixa de aceitar novas reservas e mantém histórico. |
| RF-07 | Autenticar usuário real | Cadastro/login abrem o marketplace; logout revoga acesso; sem sessão, API retorna 401. |
| RF-08 | Solicitar reserva | Cria pedido PENDENTE com datas válidas para ferramenta ativa. |
| RF-09 | Limitar empréstimo grátis | Reserva gratuita com datas diferentes é rejeitada na API. |
| RF-10 | Calcular aluguel | API calcula dias inclusivos e total em BRL corretamente. |
| RF-11 | Aprovar reserva | Só dono aprova PENDENTE; reserva vira APROVADA se sem conflito. |
| RF-12 | Impedir conflito | Segunda aprovação sobreposta à primeira é recusada. |
| RF-13 | Recusar reserva | Proprietário pode marcar pedido pendente como RECUSADA. |
| RF-14 | Consultar reservas | Cada usuário vê seus pedidos; dono vê solicitações das suas ferramentas. |
| RF-15 | Concluir reserva | Proprietário encerra empréstimo/aluguel aprovado, preservando histórico. |
| RF-16 | Cancelar reserva | Solicitante cancela PENDENTE; solicitante ou proprietário cancela APROVADA. Histórico é preservado e o período liberado. |
| RF-17 | Tratar estados e erros | Interface mostra carregamento, campos inválidos e erros de rede/API. |
| RF-18 | Demonstrar persistência | Dados permanecem no banco após reinicialização dos processos e contêiner. |
| RF-19 | Informar outra categoria | Nome digitado é criado ou reutilizado ao salvar, sem diferenciar maiúsculas e espaços repetidos. |
| RF-20 | Enviar capa do anúncio | Uma capa JPG/PNG/WebP até 5 MB pode ser enviada, visualizada antes de salvar e substituída na edição. |
| RF-21 | Consultar/editar o próprio perfil | Nome, e-mail e telefone persistidos; e-mail único, senha atual exigida para trocá-lo; outra conta não é alterada. |
| RF-22 | Foto de perfil | JPG/PNG/WebP até 5 MB com prévia, substituição, remoção e iniciais como alternativa; cabeçalho acompanha os dados salvos. |
| RF-23 | Alterar senha | Senha atual e confirmação obrigatórias; nova senha de 8–100; sessões antigas revogadas e sessão atual renovada. |
| RF-24 | Reputação da conta | Média real e total de avaliações recebidas, lista de notas/comentários; sem nota, “Ainda sem avaliações”. |
| RF-25 | Avaliar participante/anúncio | Reserva concluída permite avaliação mútua de usuários e avaliação separada do anúncio pelo solicitante, uma vez por alvo/reserva. |
| RF-26 | Denunciar usuário | Participante denuncia o outro em qualquer estado da reserva; motivo/descrição obrigatórios, acompanhamento privado e decisão por ADMIN; sem punição automática. |
| RF-27 | Administrar usuários/denúncias | Papel ADMIN verificado na API; motivo, histórico e notificações nas decisões; nenhum acesso administrativo por cadastro comum. |
| RF-28 | Advertir/suspender/reativar | Advertência comunicada; suspensões revogam sessões e bloqueiam login com motivo/prazo, sem apagar histórico. |
| RF-29 | Notificações pessoais | Eventos de reservas/avaliações/moderação, contador, paginação e marcação de leitura, somente da própria conta. |

**Situação da verificação:** os requisitos principais estão implementados e têm testes de integração. Isso não equivale à aprovação visual de todas as telas. Consulte a matriz em [TESTES.md](TESTES.md) para resultados e limites, especialmente RF-17/RF-18, e a seção 19 para localizar código e testes.

### 6.1 Requisitos não funcionais

- **RNF-01 — Compatibilidade:** Node 22–24, PostgreSQL 15–16, com versões utilizadas registradas.
- **RNF-02 — Execução local:** subir banco via `docker compose`, backend Node, frontend React.
- **RNF-03 — Manutenibilidade:** rotas, controladores, serviços/validações e acesso a dados separados.
- **RNF-04 — Usabilidade:** mensagens em português, interface responsiva, navegação simples.
- **RNF-05 — Consistência:** validações críticas no backend e operações sensíveis em transação.
- **RNF-06 — Segurança básica:** não versionar `.env` com senhas; não expor endereço nos endpoints públicos; usar dados fictícios.
- **RNF-07 — Evidência:** tarefas Kanban, commits e decisões da IA rastreáveis.
- **RNF-08 — Reprodutibilidade:** `README.md` com pré-requisitos, variáveis e comandos para rodar do zero.
- **RNF-09 — Hospedagem:** frontend Vercel, API Render, PostgreSQL/Storage Supabase, com TLS, sessão segura, armazenamento persistente e configuração por ambiente; desenvolvimento local continua disponível. Implantação real exige validação posterior.

---

## 7. Modelo de dados implementado (PostgreSQL + Prisma)

### 7.1 Relacionamentos

```text
USUARIO (1) -------- (N) FERRAMENTA
CATEGORIA (1) ------ (N) FERRAMENTA
USUARIO (1) -------- (N) RESERVA [como solicitante]
FERRAMENTA (1) ----- (N) RESERVA
USUARIO (1) -------- (N) SESSAO
RESERVA (1) ------- (N) AVALIACAO_USUARIO [uma por avaliador]
RESERVA (1) ------- (0..1) AVALIACAO_ANUNCIO
RESERVA (1) ------- (N) DENUNCIA_USUARIO [uma por denunciante]
USUARIO (1) -------- (N) NOTIFICACAO [destinatário]
USUARIO (1) -------- (N) ACAO_MODERACAO [administrador e alvo]
```

### 7.2 Entidades e campos implementados

**Usuario**

- `id`: chave primária.
- `nome`: texto obrigatório.
- `email`: texto único normalizado para autenticação real.
- `telefone`, `senhaHash`: acrescentados em 08/12/2026; cadastro real exige ambos, com e-mail único normalizado. Detalhes da transição e de Sessao na seção 20.
- `fotoUrl`: caminho opcional de foto em uploads, acrescentado pela migração de perfil; sem imagem, UI usa iniciais.
- `papel`: USUARIO ou ADMIN; `statusConta`: ATIVA, SUSPENSA_TEMPORARIA ou SUSPENSA_PERMANENTE; `suspensoAte` e `motivoSuspensao` registram o bloqueio. Estado efetivo considera expiração temporária; detalhes na seção 23.
- `bairro`: texto opcional para perfil.
- `createdAt`, `updatedAt`: datas de auditoria.

**Categoria**

- `id`: chave primária.
- `nome`: texto único (ex.: Ferramentas Elétricas, Jardinagem, Construção, Limpeza).
- `descricao`: texto opcional.

**Ferramenta**

- `id`: chave primária.
- `titulo`, `descricao`: obrigatórios.
- `categoriaId`: chave estrangeira para `Categoria`.
- `proprietarioId`: chave estrangeira para `Usuario`.
- `modalidade`: enum `ALUGUEL` ou `EMPRESTIMO`.
- `precoDiaria`: `Decimal(10,2)`; obrigatório e maior que zero no aluguel; nulo no empréstimo (total gratuito = zero).
- `imagemUrl`: caminho de imagem ilustrativa local ou capa em `/uploads/`; uma única capa por anúncio. JPG, PNG ou WebP até 5 MB, substituível na edição. Arquivo salvo no backend; banco guarda o caminho.
- `cep`, `logradouro`, `numero`, `bairro`, `cidade`, `uf`: obrigatórios; `complemento`: opcional.
- `ativa`: booleano (padrão `true`).
- `createdAt`, `updatedAt`.

**Reserva**

- `id`: chave primária.
- `ferramentaId`: referência à ferramenta.
- `solicitanteId`: referência ao usuário que pediu.
- `dataRetirada`, `dataDevolucao`: colunas do tipo `DATE` (sem horário), via Prisma `@db.Date` se aplicável à versão adotada.
- `diarias`: inteiro calculado no servidor.
- `valorTotal`: `Decimal(10,2)` calculado e armazenado no momento da solicitação para preservar o valor histórico.
- `status`: enum `PENDENTE`, `APROVADA`, `RECUSADA`, `CANCELADA`, `CONCLUIDA`.
- `createdAt`, `updatedAt`.

**Entidades acrescentadas à estrutura inicial:**

| Modelo | Dados e vínculos principais | Detalhes |
|---|---|---|
| Sessao | Hash do token como chave, usuário, criação e expiração; token bruto somente no cookie | Seção 20 |
| AvaliacaoUsuario | Reserva, avaliador, avaliado, nota 1–5 e comentário; unicidade reserva/avaliador | Seção 22 |
| AvaliacaoAnuncio | Reserva única, solicitante avaliador, ferramenta, nota 1–5 e comentário | Seção 22 |
| DenunciaUsuario | Reserva, denunciante, denunciado, motivo, descrição, status e dados da resolução administrativa | Seções 22/23 |
| AcaoModeracao | Administrador, usuário alvo, denúncia opcional, tipo, motivo, prazo e criação | Seção 23 |
| Notificacao | Destinatário, tipo, título, mensagem, reserva/denúncia opcionais e data de leitura | Seção 23 |

**Implementação verificável:** os dez modelos estão em [schema.prisma](../backend/prisma/schema.prisma), com seis migrações em `backend/prisma/migrations/`, incluindo proteção por RLS acrescentada na etapa de hospedagem. Valores usam Decimal(10,2), datas de reserva usam DATE e IDs usam inteiros autoincrementais, exceto a chave de Sessao. A prevenção de sobreposição é feita pelo serviço de reservas em transação, não por um índice isolado. Campos não nulos no banco não substituem a validação de texto obrigatório na API.

### 7.3 Integridade e exclusão

A remoção visual de um anúncio será preferencialmente **desativação lógica** (`ativa=false`), para não quebrar referências das reservas históricas. Categorias e usuários em uso não devem ser apagados indiscriminadamente. A exclusão física fica fora do MVP se representar risco de perda de histórico.

---

## 8. Fluxos de uso e comportamento da aplicação

### 8.1 Fluxo A — Anunciar ferramenta

1. Entrar na conta do proprietário com e-mail e senha.
2. Abrir **Anunciar ferramenta**.
3. Informar título, descrição, categoria existente ou Outra categoria (nome digitado), modalidade e imagem ilustrativa ou arquivo de capa.
4. Se `ALUGUEL`, informar preço diário positivo; se `EMPRESTIMO`, ocultar e ignorar o preço.
5. Informar CEP, logradouro, número, bairro, cidade e UF; complemento opcional.
6. Validar no frontend para orientar o usuário e **validar novamente no backend**.
7. Persistir via Prisma no PostgreSQL; mostrar confirmação e anúncio no catálogo.

### 8.2 Fluxo B — Solicitar uma reserva

1. Entrar em outra conta, diferente do proprietário da ferramenta.
2. Localizar a ferramenta no catálogo.
3. Abrir os detalhes e escolher retirada e devolução.
4. Frontend exibe prévia: diárias e valor total ou **Grátis — máximo de 1 dia**.
5. Backend confere propriedade, anúncio ativo, datas e modalidade; **recalcula** dias/valor.
6. Gravar solicitação `PENDENTE` e exibir no painel do interessado e do proprietário.

### 8.3 Fluxo C — Proprietário decide

1. Proprietário acessa **Solicitações recebidas**.
2. Ao aprovar, backend inicia uma transação e **serializa aprovações da mesma ferramenta** (ex.: bloqueio da linha `Ferramenta` com `SELECT ... FOR UPDATE` dentro da transação, seguido da busca de conflitos e atualização da reserva; verificar compatibilidade com o Prisma instalado).
3. Se já existe reserva aprovada com datas sobrepostas, retornar erro de conflito (HTTP **409**), sem aprovar.
4. Caso contrário, mudar status para `APROVADA` e disponibilizar o endereço completo somente na visão autorizada do dono e do solicitante aprovado.
5. O proprietário pode recusar uma pendente; após a devolução, pode marcar uma aprovada como concluída.

### 8.4 Fluxo D — Persistência e retorno

Reiniciar frontend/backend e contêiner sem excluir o volume do PostgreSQL. Anúncios e reservas devem continuar disponíveis. **Não utilizar** `docker compose down -v` em demonstrações com dados que se pretende manter.

---

## 9. Interface implementada e revisão visual pendente

| Página | Elementos necessários | Ações principais |
|---|---|---|
| Login/Cadastro | Formulários de entrada e criação de conta, mensagens de erro, mostrar senha | Entrar, cadastrar e alternar entre as duas telas |
| Meu perfil | Foto/iniciais, dados pessoais, alteração de senha e avaliação ainda vazia | Salvar dados, enviar/remover foto e alterar senha |
| 1. Início/Catálogo | Cabeçalho, busca, categorias, filtros, cartões com foto e selo Grátis/preço | Pesquisar e abrir detalhes |
| 2. Detalhes/Reserva | Foto maior, descrição, categoria, proprietário, bairro/cidade, modalidade, datas, total | Enviar solicitação |
| 3. Anunciar/Editar | Formulário, modalidade, preço condicional, imagem de referência e endereço completo | Salvar/editar |
| 4. Painel do proprietário | Meus anúncios, solicitações, aprovar/recusar, concluir e cancelar aprovada | Gerenciar anúncios e pedidos |
| 5. Minhas reservas | Lista de solicitações, períodos, valor, status, informações da reserva aprovada | Acompanhar/cancelar pendente ou aprovada |

Componentes reutilizáveis sugeridos: `Header`, `FerramentaCard`, `FiltroFerramentas`, `FormularioFerramenta`, `FormularioReserva`, `StatusBadge`, `MensagemErro`, `Loading`, `SeletorUsuarioDemo`.

O formulário permite escolher uma imagem local ilustrativa ou enviar uma única capa JPG, PNG ou WebP de até 5 MB, com prévia e substituição na edição. Arquivos são locais ao backend, sem serviço externo. Também há Outra categoria com nome digitado (até 60 caracteres), criado/reutilizado ao salvar o anúncio. Alterações autorizadas pelo estudante em 10/11/2026. Não exibir endereço residencial completo em cartões públicos.

---

## 10. Arquitetura, tecnologias e organização de pastas

### 10.1 Fluxo técnico

```text
NAVEGADOR
  React + Vite (interface)
       | HTTP + JSON (fetch)
       v
  Node.js + Express (API REST)
       | validação + regras de negócio
       v
  Prisma ORM (acesso aos dados)
       | PostgreSQL
       v
  PostgreSQL 16 em Docker Compose (volume persistente)
```

**Ferramentas selecionadas:** VS Code (editor), Node.js 24 (runtime alvo), Express (servidor), nodemon (reinício em desenvolvimento), React + Vite (frontend), PostgreSQL 16, Docker Desktop + Compose, Prisma ORM (modelos/migrations), Thunder Client ou Postman (testes da API), Git/GitHub (versionamento), GitHub Projects (Kanban), ChatGPT/Work/Codex (assistência de IA), Figma opcional (protótipos).

**Uso efetivo:** Codex foi utilizado para implementação, testes e revisão documental, conforme registros IA-09 a IA-34. Não é uma dependência da aplicação. Testes foram executados com o runner nativo do Node e requisições HTTP; não há comprovação de uso de Postman, Thunder Client ou Figma nesta implementação.

### 10.2 Estrutura real do projeto (resumo da inspeção)

```text
FerramentaCompartilhada/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   └── migrations/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── utils/
│   │   ├── lib/
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts/
│   ├── test/
│   ├── uploads/             # arquivos locais; ignorados pelo Git
│   ├── prisma.config.ts
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── imagens/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── styles.css
│   │   ├── main.jsx
│   │   └── App.jsx
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── .env.example
├── docs/
│   ├── DOCUMENTACAO_MESTRE.md
│   ├── DOCUMENTACAO_IA.md
│   ├── README.md
│   ├── AGENTS.md
│   └── TESTES.md
├── docker-compose.yml
└── .gitignore
```

**A árvore resume arquivos existentes.** Dependências, cliente Prisma gerado, builds, credenciais e conteúdo de uploads foram omitidos. As telas React estão em `App.jsx` e nos componentes `Marketplace`, `Autenticacao`, `Perfil`, `Reputacao`, `Administracao` e `Notificacoes`; não existe pasta `pages/`. Requisitos e arquitetura estão concentrados neste documento. Origin aponta para `https://github.com/rafael-mansur/FerramentaCompartilhada.git`; publicações anteriores estão nos registros IA-22/28, e a preparação local atual no IA-32.

`node_modules/`, `.env`, arquivos temporários e credenciais **não** entram no Git. `README.md` precisa conter pré-requisitos, versões, instalação, configuração de variáveis, migrações, dados de demonstração e como iniciar frontend/backend.

---

## 11. Contrato da API REST implementado

A API responde com JSON no prefixo `/api`. A identidade vem do cookie de sessão;
`x-usuario-demo` não autentica. Todas as rotas do marketplace exigem sessão válida.
Criação/edição de anúncio aceitam multipart com campo `capa`; o formulário usa
`categoriaId=OUTRA` e `categoriaNome`. Capas são servidas em `/uploads/`.

| Método e rota | Função | Observação |
|---|---|---|
| `GET /api/health` | Confirmar API online | Retorna status simples |
| `GET /api/health/db` | Confirmar conexão PostgreSQL | Retorna 503 se banco indisponível |
| `GET /api/categorias` | Listar categorias | Dados pré-carregados |
| `POST /api/auth/cadastro` | Criar conta e iniciar sessão | Nome, email, telefone, senha |
| `POST /api/auth/login` | Iniciar sessão | Email e senha |
| `GET /api/auth/eu` | Consultar conta atual | Requer cookie válido |
| `POST /api/auth/logout` | Encerrar sessão | Revoga token no banco e limpa cookie |
| `GET /api/ferramentas` | Catálogo com filtros | Apenas anúncios ativos; omitir endereço completo |
| `GET /api/ferramentas/minhas` | Anúncios do perfil selecionado | Inclui endereço próprio e desativados |
| `GET /api/ferramentas/:id` | Detalhes públicos | Omitir endereço completo |
| `POST /api/ferramentas` | Criar anúncio | Proprietário é a conta da sessão |
| `PUT /api/ferramentas/:id` | Editar anúncio | Conferir se é da conta autenticada |
| `PATCH /api/ferramentas/:id/desativar` | Desativar | Preservar reservas históricas |
| `POST /api/reservas` | Solicitar | Recalcular dias/total; status PENDENTE |
| `GET /api/reservas/minhas` | Reservas solicitadas | Filtrar por perfil demo selecionado |
| `GET /api/reservas/recebidas` | Pedidos para minhas ferramentas | Filtrar por dono |
| `PATCH /api/reservas/:id/aprovar` | Aprovar após verificar conflitos | Transação + 409 se período ocupado |
| `PATCH /api/reservas/:id/recusar` | Recusar pendente | Somente proprietário |
| `PATCH /api/reservas/:id/cancelar` | Cancelar pendente ou aprovada | Pendente: solicitante; aprovada: solicitante ou proprietário |
| `PATCH /api/reservas/:id/concluir` | Concluir aprovada | Somente proprietário |

**Identificação atual:** sessão de oito horas, cookie HttpOnly/SameSite=Strict,
Secure em produção. Middleware em `backend/src/middlewares/autenticacao.js`;
rotas de conta em `backend/src/routes/autenticacao.js`. Middleware e rota demo removidos.

**Códigos de erro esperados:** `400` para dados inválidos, `404` para recurso inexistente, `403` para operação não permitida no modo de demonstração, `409` para conflito de período ou estado, `500` para falha inesperada com mensagem segura ao usuário. A resposta de erros deve seguir formato uniforme, por exemplo `{ "erro": "PERIODO_INDISPONIVEL", "mensagem": "A ferramenta já está reservada nessas datas." }`.

---

## 12. Etapas de produção e critérios de conclusão

**Leitura desta seção:** as etapas abaixo preservam o plano inicial. Ambiente,
banco e marketplace foram implementados e publicados em novembro (IA-22).
Cadastro/login foram adicionados localmente em dezembro (seção 20), sem publicação.
Kanban e revisão acadêmica da dupla continuam pendentes. Os parágrafos “Status
em 10/11” abaixo são checkpoints anteriores à implementação.

O plano adotou desenvolvimento incremental, com entregas verificáveis e testes.
Commits representam marcos quando autorizados; a publicação inicial foi
expressamente autorizada e confirmada no IA-22.
O plano inicial abaixo deve ser lido junto ao estado atual, não como evidência
de que todas as atividades de gestão já foram realizadas.

### Etapa 1 — Planejar e organizar

**Status em 10/11:** ideia e documentação preparadas; repositório GitHub informado como criado; primeiro envio de arquivos e quadro Kanban **não comprovados**.

- Revisar esta documentação e converter em `docs/REQUISITOS.md` quando útil.
- Confirmar telas e campos; desenhar wireframes básicos (Figma ou papel).
- Criar repositório GitHub privado/público conforme decisão da dupla.
- Criar Kanban com colunas `A fazer`, `Em andamento`, `Em teste`, `Concluído`.
- Distribuir tarefas e abrir `DOCUMENTACAO_IA.md` desde o início.

**Concluída quando:** requisitos aceitos pela dupla, tarefas criadas e arquivos iniciais versionados.

### Etapa 2 — Preparar ambiente

**Status em 10/11:** pastas `backend/` e `docs/` criadas; Docker detectado no Windows (`docker --version`), mas execução de contêiner, Node/npm/Git, backend, frontend e banco **a verificar ou iniciar**.

- Instalar/verificar Node.js 24, npm, Git e Docker Desktop.
- Criar `backend` Express com nodemon e `frontend` React/Vite.
- Criar `docker-compose.yml` PostgreSQL 16 com volume persistente.
- Configurar `.env.example` e Prisma numa versão compatível/fixada.

**Concluída quando:** `docker compose up -d` sobe o PostgreSQL; API health e React abrem localmente.

### Etapa 3 — Banco e dados de exemplo

- Criar enums/entidades e migrations Prisma.
- Popular categorias, 2 perfis fictícios e ferramentas demonstrativas.
- Conferir relações e persistência após reinício.

**Concluída quando:** banco consultável, tabelas relacionais corretas e dados persistentes.

### Etapa 4 — CRUD de anúncios e catálogo

- Criar rotas para listar, detalhar, cadastrar, editar e desativar.
- Validar categoria, modalidade, preço e endereço.
- Testar rotas no Thunder Client/Postman.
- Criar catálogo React, filtros e formulário de anúncios.

**Concluída quando:** é possível cadastrar uma ferramenta e encontrá-la no catálogo.

### Etapa 5 — Reservas e regras críticas

- Criar solicitação com datas, dias inclusivos e total no backend.
- Rejeitar empréstimo gratuito com mais de um dia.
- Impedir reserva da própria ferramenta.
- Criar aprovar/recusar/cancelar/concluir, verificando permissões.
- Implementar transação de aprovação sem conflitos, inclusive concorrência.
- Exibir histórico/solicitações nas telas correspondentes.

**Concluída quando:** o fluxo completo funciona e conflitos são rejeitados.

### Etapa 6 — Acabamento e integração

- Ajustar responsividade, estados vazios, loading e mensagens de erro.
- Usar imagens locais e conteúdo fictício apresentável.
- Revisar exposição do endereço público/privado.

**Concluída quando:** principal demonstração funciona sem ajustes manuais no banco.

### Etapa 7 — Verificação, documentação e apresentação

- Rodar testes com a matriz da seção 14.
- Revisar `README.md`, `DOCUMENTACAO_IA.md`, Kanban e commits.
- Testar instalação e execução a partir de instruções do README.
- Ensaiar apresentação em 10 minutos e ter dados de demonstração prontos.

**Concluída quando:** dupla consegue iniciar e explicar o sistema sem depender da IA durante a avaliação.

---

## 13. Planejamento de equipe, Kanban e Git

### 13.1 Divisão inicial de responsabilidades

**Divisão inicial proposta, não evidência de trabalho realizado pela dupla.**
As contribuições informadas posteriormente e a autoria autorizada para a evolução
de autenticação estão na seção 13.4; a divisão A/B abaixo continua sendo proposta.

**Integrante A:** banco, Docker, Prisma, API Express e testes de regras de negócio.  
**Integrante B:** protótipos, interface React, formulários, catálogo e integração visual.  
**Ambos:** revisão de requisitos, integração, testes finais, documentação, decisões de IA e apresentação. Cada integrante deve entender o fluxo geral.

### 13.2 Quadro Kanban sugerido

**Decisão de execução atual:** a equipe quer focar no GitHub e no ambiente e **adiou o Kanban**. Como o documento do professor ainda exige gestão visual, manter esta seção e retomar a atividade antes da avaliação, sem alegar que está pronta.

Tarefas iniciais: criar repositório; configurar GitHub Projects; escrever requisitos; desenhar cinco telas; configurar Docker/PostgreSQL; iniciar Express; iniciar React; criar migrations e seed; API de ferramentas; formulário de anúncio; catálogo e filtros; API de reservas; aprovação sem conflito; painéis; testes; README; documentação IA; ensaio.

Colunas: **A fazer → Em andamento → Em teste → Concluído**. Guardar capturas de momentos importantes no diretório `docs/kanban-prints/`. Uma tarefa só entra em “Concluído” quando verificada.

### 13.3 Disciplina de versionamento

- Antes de trabalhar, atualizar o repositório (`git pull` na branch adequada).
- Evitar mudanças simultâneas no mesmo arquivo sem alinhamento.
- Usar commits semânticos: `feat: ...`, `fix: ...`, `docs: ...`, `test: ...`, `chore: ...`.
- Fazer commits por funcionalidade; não concentrar todo o desenvolvimento num único commit.
- Não enviar `.env`, senhas, dados reais de moradores ou `node_modules/` ao GitHub.
- Documentar mudanças de regra e arquitetura neste documento e na documentação de IA.

### 13.4 Contribuições informadas e autoria da evolução de autenticação

Em 08/12/2026, Rafael informou que avaliou melhorias com o colega e que o ajuste
da senha para 8–100 caracteres foi sugerido por Wendell-Aurelio. A execução das
alterações foi conduzida neste computador com assistência do Codex, conforme
os registros IA-24/25. O estudante solicitou atribuir a Wendell-Aurelio a autoria
de **todo o commit** de login, cadastro, regra da senha e documentação.

Autor Git autorizado: **Wendell-Aurelio <aureliowendell69@gmail.com>**.
O committer mantém a identidade local de Rafael; a opção --author é aplicada
somente a esse commit, sem mudar a configuração global ou reescrever os commits
anteriores. Essa informação registra a atribuição solicitada e o uso efetivo da
IA; a revisão e a participação acadêmica continuam a ser documentadas pela dupla.
O envio remoto não foi autorizado nesta solicitação.

**Evolução posterior — IA-32:** a equipe solicitou consolidar perfil, reputação,
denúncias, administração, notificações e documentação com os dois integrantes
como autores. Para este novo commit, usar Wendell-Aurelio
<aureliowendell69@gmail.com> como autor principal, Rafael
<rafaelmansur340@gmail.com> no trailer `Co-authored-by` e como committer local.
Título: `feat: adiciona perfil, avaliacoes, moderacao e notificacoes`.
Isso registra coautoria explícita para o novo commit. No commit histórico de
login, Rafael constava como committer, sem trailer de coautoria. Preservar esse
histórico, a descrição do uso de IA e as contribuições efetivamente informadas.
A solicitação atual prepara o commit local para envio, sem executar push.

---

## 14. Plano de testes e cenários obrigatórios

| ID | Cenário | Resultado esperado |
|---|---|---|
| T-01 | Cadastrar ferramenta paga com endereço completo | Persiste e aparece no catálogo com preço |
| T-02 | Cadastrar empréstimo gratuito | Mostra Grátis e nenhum preço cobrado |
| T-03 | Cadastrar aluguel sem preço / preço negativo | API rejeita com validação |
| T-04 | Cadastrar anúncio sem bairro ou cidade | API rejeita |
| T-05 | Visitante abre anúncio | Vê bairro/cidade, **não** endereço completo |
| T-06 | Solicitar aluguel de 10 a 12/11, R$ 15/dia | 3 diárias, total **R$ 45,00** |
| T-07 | Solicitar empréstimo gratuito 10 a 10/11 | Pedido PENDENTE, total R$ 0,00 |
| T-08 | Solicitar empréstimo gratuito 10 a 11/11 | API rejeita |
| T-09 | Solicitar devolução antes da retirada | API rejeita |
| T-10 | Proprietário solicita a própria ferramenta | API rejeita |
| T-11 | Duas solicitações PENDENTES sobrepostas | Ambas podem existir pendentes |
| T-12 | Aprovar primeira e depois segunda sobreposta | Primeira APROVADA; segunda falha com HTTP 409 |
| T-13 | Aprovar duas reservas sobrepostas simultaneamente | No máximo **uma** resulta APROVADA |
| T-14 | Aprovar reservas não sobrepostas | Ambas aprovadas |
| T-15 | Proprietário recusa pedido pendente | Status RECUSADA |
| T-16 | Solicitante cancela pedido pendente | Status CANCELADA |
| T-17 | Proprietário conclui reserva aprovada | Status CONCLUIDA; histórico permanece |
| T-18 | Reiniciar API, frontend e Docker sem remover volume | Dados continuam cadastrados |
| T-19 | Acessar ferramenta desativada e tentar reservar | Nova reserva rejeitada |
| T-20 | Remover conexão da API durante uso | Frontend exibe erro, sem ficar em branco |

O quadro define os resultados esperados; a evidência atual fica em [TESTES.md](TESTES.md), com 18 testes automatizados aprovados na última execução registrada. A matriz distingue API, persistência parcial e revisão visual pendente, sem declarar todos os cenários manuais aprovados.

---

## 15. Uso de IA e documentação exigida pelo professor

### 15.1 Política para qualquer agente que assumir o desenvolvimento

1. **Ler esta documentação e o edital antes de gerar código.** Em conflito, priorizar as exigências do professor; em seguida, decisões expressas da equipe; por último, sugestões técnicas.
2. **Trabalhar em uma funcionalidade por vez.** Antes de alterar arquivos, indicar o objetivo, arquivos envolvidos e testes de aceitação.
3. **Não inventar testes, commits, instalações ou arquivos.** Só marcar como concluído o que foi de fato executado/verificado.
4. **Respeitar stack e limites de versões.** Não substituir React/Express/PostgreSQL/Docker por tecnologias alternativas sem aprovação.
5. **Explicar decisões técnicas**, especialmente validação de datas, segurança do endereço e prevenção de conflitos.
6. **Preservar migrações e dados**; não apagar banco sem autorização, não expor segredos e não usar endereços reais na demonstração.
7. **Registrar prompts e iterações no `DOCUMENTACAO_IA.md`** após cada parte relevante. O agente deve fornecer também um resumo compreensível ao estudante.
8. **Não aumentar o escopo** com chat, pagamento, login real, upload complexo ou notificações sem decisão explícita.
9. **Priorizar funcionamento local e reprodutibilidade.** O edital citava 09/11/2026 como data de apresentação; confirmar com o professor a situação atual do prazo.

### 15.2 Formato obrigatório de `DOCUMENTACAO_IA.md`

Para cada grande funcionalidade, preencher a tabela descrita no edital:

| Problema/requisito | Prompt exato utilizado | Refinamento/iterações | Decisão de engenharia e critério de aceitação |
|---|---|---|---|
| Ex.: evitar reservas conflitantes | **Colar prompt real, sem reescrever** | Ex.: primeira solução não tratava concorrência; foi revisada | Ex.: transação validada com dois pedidos simultâneos |

**A linha acima é apenas um modelo, não um histórico de teste executado.** Preservar o texto literal enviado à IA, registrar o que ela errou/corrigiu, por que a dupla aceitou a solução e qual teste foi realizado. Registrar também versões de ferramentas e limitações encontradas.

### 15.3 Registro fiel do planejamento já conduzido com IA

**Registro histórico da concepção, anterior à implementação.** O parágrafo e os exemplos abaixo descrevem o primeiro planejamento. O uso posterior para gerar/corrigir código, executar testes e revisar documentos está nos registros IA-09 em diante do `DOCUMENTACAO_IA.md`.

Até o momento, a IA foi usada para **análise do edital**, **brainstorming de ideias**, **avaliação de viabilidade do conceito**, **refinamento de regras**, **sugestão da arquitetura**, **planejamento por etapas** e **orientações de instalação de WSL/Docker e organização do VS Code/GitHub**. O estudante executou comandos de criação da pasta e de verificação da instalação, mas **ainda não há geração/teste de código da aplicação comprovada**.

Exemplos de solicitações reais que orientaram o planejamento, transcritas da conversa:

> “preciso fazer esse trabalho, preciso que voce me explique, o melhor jeito de fazer, quais ferramentas utilizar, algumas ideias de projetos, etc... oq mais achar importante, e precisam ser alguns projetos diferentes dos tradicionais, mas nao dificeis”

> “No projeto FerramentaCompartilhada, quero implementar uma reserva de ferramentas com data de retirada e devolução, cálculo de dias e valor total, aprovação pelo proprietário e prevenção de conflitos de reserva. Explique os requisitos e o funcionamento técnico, sem implementar ainda.”

> “agora que ja entendemos como o projeto ia funcionar, pode fazer um arquivo de documentacao, documentando tudo que fizemos ate agora, elaboracao de ideias, ferramentas, estrutura etc, e como iremos produzir o projeto”

Outros pedidos reais que marcaram a configuração:

> “vamos para o proximo passo, organizar github e ambiente de desenvolvimento, vamos esquecer o kanban”

> “vamo continuar com a configuracao da pasta do projeto e organizar no vscode, ja criei o repositorio no github, ja execultei este comando aqui”

> “antes, consegue me mandar a documentacao mestre denovo? se puder adicionar tambem oque fizemos agora, organizei o github e a pasta do projeto, parei na parte da pasta backend e frontend, nao comecei ainda”

A regra do empréstimo gratuito por somente um dia e o endereço obrigatório também foram **decisões explícitas do usuário** no refinamento da ideia. Quando a equipe passar à implementação, deverá continuar o registro dos prompts literais nos arquivos apropriados; esta seção é um resumo de origem e **não substitui o formato exigido pelo professor**.

### 15.4 Modelo histórico de prompt de retomada (não usar como estado atual)

O texto abaixo foi redigido no checkpoint inicial e está preservado como histórico. Para retomar hoje, use o estado do cabeçalho e a seção 18; não execute as instruções antigas para criar estruturas já existentes.

```text
Você é o assistente técnico do projeto acadêmico FerramentaCompartilhada.
Antes de alterar código, leia integralmente esta documentação e o edital.
STATUS INFORMADO EM 10/11/2026:
- Ideia, arquitetura e regras de negócio planejadas.
- Repositório GitHub já criado pelo estudante, mas ainda não verificado
  se existe origin configurado, commit inicial ou push.
- Pasta local C:\FerramentaCompartilhada criada e aberta no VS Code.
- Pastas backend/ e docs/ criadas. Estrutura interna do backend
  e pasta frontend/ ainda não iniciadas, segundo o estudante.
- Docker Desktop instalado por usuário e docker --version responde.
  O teste docker run hello-world e Compose ainda não foram confirmados.
- O Kanban foi adiado pelo estudante, mas é exigido no edital.
- O edital marcava apresentação em 09/11/2026 (data já passada);
  não presumir prorrogação ou entrega.

STACK E REGRAS:
- Node.js 22–24 + Express + nodemon; React com Vite;
  PostgreSQL 15–16 via Docker Compose; Prisma; Git/GitHub.
- Anúncios: ALUGUEL pago ou EMPRESTIMO gratuito, com endereço
  completo obrigatório. Mostrar publicamente só bairro e cidade.
- Empréstimo gratuito: retirada e devolução na mesma data.
- Aluguel: diárias inclusivas; cálculo no backend.
- Reservas começam PENDENTE, são aprovadas/recusadas pelo dono e
  não podem ser aprovadas em períodos conflitantes.
- Usar dados fictícios no MVP; não há autenticação real nesta etapa.
- Não adicionar pagamentos reais, chat, GPS, login complexo ou extras.

PROTOCOLO:
1. Continue do ponto em que o estudante parou. Não recrie pastas já
   existentes nem presuma arquivos/comandos ainda não confirmados.
2. Antes de programar, explique o próximo passo com comandos para
   PowerShell e indique onde criar cada arquivo no VS Code.
3. Faça uma etapa por vez, peça a saída do teste correspondente,
   e só marque concluído o que for executado e confirmado.
4. Relembre a necessidade de documentar prompts e decisões de IA.
5. Use como primeira tarefa: verificar a raiz do projeto, organizar
   backend/src e criar o frontend React/Vite, sem implementar telas.
```

---

## 16. Cronograma original do edital e replanejamento em 10/11/2026

O planejamento anterior usava **02–09/11/2026** e previa entregar o sistema em **09/11/2026**. Essas datas agora representam o **cronograma histórico inicialmente proposto**, **não** atividades executadas nem um prazo novo. **Como a atualização ocorre em 10/11/2026, confirmar imediatamente com o professor a situação do trabalho e qualquer nova data**.

Para a retomada, usar prioridades sequenciais em vez de inventar datas:

| Ordem | Marco de execução | Evidência exigida para marcar como concluído |
|---|---|---|
| 1 | Confirmar arquivos na raiz e ligação do Git local ao GitHub | `git status`, `git remote -v`, arquivos visíveis no VS Code |
| 2 | Preparar backend e frontend sem lógica de negócio | API simples do Express e tela Vite/React funcionando |
| 3 | Confirmar Docker e criar banco PostgreSQL 16 com Compose | `docker run hello-world` e `docker compose ps` sem erros |
| 4 | Criar schema Prisma, migrations e dados fictícios | Tabelas e registros consultáveis após reiniciar |
| 5 | Implementar cadastro, catálogo, filtros e detalhes | CRUD funcionando com API e React |
| 6 | Implementar solicitação/aprovação e prevenção de conflito | Testes de 1 dia gratuito e rejeição de datas sobrepostas |
| 7 | Concluir documentação, GitHub, Kanban exigido e apresentação | README reproduzível, `DOCUMENTACAO_IA.md` e demonstração integral |

**Prioridade de escopo:** catálogo, anúncio, reserva, aprovação e conflito; recursos opcionais somente depois desses fluxos funcionando.

### 16.1 Roteiro sugerido da apresentação (10 minutos)

1. **1 min:** problema da compra de ferramentas pouco utilizadas e proposta colaborativa.
2. **2 min:** requisitos, modalidades, regra de empréstimo de 1 dia e arquitetura.
3. **4 min:** proprietário anuncia, interessado solicita, proprietário aprova, teste de conflito e visualização do status.
4. **2 min:** GitHub, Kanban, uso da IA, correções e decisões de engenharia.
5. **1 min:** dificuldades, limites do MVP e próximas melhorias.

---

## 17. Decisões adotadas e limites

As escolhas abaixo descrevem a implementação atual. Cancelamento de aprovada, categoria digitada e envio de capa vieram de solicitações expressas do estudante. As demais escolhas técnicas mantêm o MVP simples e podem ser revistas mediante nova decisão registrada.

| Tema | Padrão recomendado para começar | Por quê |
|---|---|---|
| Identificação | Cadastro e login com sessão; duas contas completas para teste | Evolução autorizada em 08/12/2026; seletor demo removido |
| Fotos | Ilustração local ou envio de uma capa JPG/PNG/WebP até 5 MB, com prévia e troca na edição | Upload local simples autorizado em 10/11/2026; sem galeria ou serviço externo |
| CEP | Digitação e validação básica; sem API de busca de CEP | Mantém aplicação offline |
| Cancelamento de aprovada | Disponível ao proprietário e ao solicitante, por solicitação expressa de 10/11/2026 | Preserva histórico e libera datas sem excluir a reserva |
| Atualização de anúncio reservado | Bloquear alterações de modalidade/preço enquanto houver PENDENTE ou APROVADA; dono não é editável; total da reserva permanece histórico | Preserva os termos da oferta e mantém implementação simples |
| Período pago | Sem limite máximo adicional inicialmente | Usuário só definiu limite para gratuito |
| Categorias | Pré-carregadas ou digitadas em Outra categoria; nome normalizado é reutilizado se existente | Ampliação autorizada em 10/11/2026, sem tela administrativa |
| Disponibilidade | Não criar agenda complexa; mostrar datas e erro caso ocupado | Menor escopo |
| Localidade | BRL, `pt-BR` e datas locais de São Paulo | Consistência na demonstração |

Login real passou a ser autorizado em 08/12/2026 e substitui a escolha anterior
do IA-18. A tabela acima preserva decisões da primeira entrega; identificação
por seletor demo foi substituída conforme seção 20 e registro IA-24.

---

## 18. Retomada atual e histórico do primeiro plano de retomada

### 18.0 Retomada válida hoje

Backend, frontend, Compose, Prisma, migrações, seed e testes estão implementados.
Use os comandos do README; não recrie arquivos ou diretórios. Cadastro/login
reais foram adicionados em 08/12/2026; perfil, avaliações/denúncias e administração/
notificações também estão implementados. Siga as seções 20–23 para as regras atuais.
Hospedagem e operação local coexistem, com bancos/imagens separados; seção 24 e
README explicam os endereços e a execução. O histórico de evolução está em
[UPGRADES DO PROJETO.md](<UPGRADES DO PROJETO.md>).
Revisão manual e evidências acadêmicas ainda precisam de fechamento. O histórico das subseções
18.1–18.3 abaixo foi escrito antes da implementação e não deve ser executado
como lista atual de tarefas.

| Pendência real | Como fechar sem inventar evidências |
|---|---|
| Revisão manual da interface e código | Dupla executa o checklist de TESTES.md e registra cenário, data, resultado e correções. |
| Responsáveis e contribuições | Informar nomes e atividades efetivas de cada integrante; a divisão da seção 13.1 é proposta. |
| Git/GitHub | Tag em 3904b50; main preserva seu código. Feature publicada até 7db2859 na última conferência; IA-39 registra atualização apenas documental nas duas branches, sem merge/push. |
| Validação da nuvem | Site público, health/db, login administrativo e sessão após reload verificados. Concluir upload, fluxo completo e persistência após redeploy conforme TESTES.md. |
| Kanban | Organizar tarefas reais e evidências do quadro; não simular datas nem um histórico que não ocorreu. |
| Ensaio e persistência completa | Executar roteiro com reserva e reiniciar todos os processos sem remover volume; registrar resultado. |
| Edital/prazo | PDF original não localizado no projeto; conferir os requisitos oficiais e a orientação atual com o professor. |

Em 08/12/2026 o estudante reviu essa decisão e autorizou cadastro e login reais.
A implementação atual está nas seções 20–24. Não recrie o seletor demo.
As publicações anteriores foram autorizadas e concluídas; o pedido IA-39 amplia
a documentação às duas branches, com commits locais somente de Markdown.
Preservar código da main, tag e histórico; não executar novo push nesta etapa.

**Histórico abaixo:** plano inicial anterior à implementação, preservado para
entender o processo. A retomada atual é a subseção 18.0.

### 18.1 Histórico — organização local inicial

1. Abrir no VS Code a pasta **`C:\FerramentaCompartilhada`**, previamente criada.
2. Confirmar no Explorer que existem **`backend/` e `docs/`**. Se o estudante tiver criado `README.md`, `.gitignore`, `DOCUMENTACAO_IA.md`, `.env.example` ou `docker-compose.yml`, **preservar e revisar**; se não, criar os arquivos de maneira orientada.
3. Colocar esta documentação-mestre atualizada em `docs/` ou na raiz, adotando um caminho único e registrando no README; evitar versões duplicadas e contraditórias.
4. Criar em `backend/` as pastas de código necessárias, a princípio `src/controllers/`, `src/routes/`, `src/services/` e `src/middlewares/`. **Elas ainda não estão confirmadas como criadas.**
5. Verificar `node -v` (deve ser 22.x–24.x), `npm -v` e `git --version`. Não presumir que já foram validados.
6. Somente depois, criar o frontend na raiz com `npm create vite@latest frontend -- --template react`; instalar dependências em `frontend/` e testar `npm run dev` no navegador.

### 18.2 Histórico — primeiro backend, Docker e GitHub

7. Iniciar o `backend/package.json`, instalar Express e nodemon e criar uma rota `/api/health` simples; confirmar que responde localmente antes de trabalhar no Prisma.
8. Com o Docker Desktop aberto, confirmar execução do motor por `docker run hello-world`; depois configurar `docker-compose.yml` para PostgreSQL 16 e testar `docker compose up -d` / `docker compose ps`.
9. Na raiz, executar **apenas comandos de inspeção primeiro**: `git status` e `git remote -v`. Como o repositório GitHub já existe, **não** usar `git init` ou `git remote add origin` às cegas. Conectar o repositório local ao remoto se necessário e fazer commits progressivos. Não sobrescrever histórico remoto.
10. Preparar `.gitignore` antes de usar `git add .`; não publicar `.env`, `node_modules/` ou dados pessoais.
11. O Kanban foi adiado; por constar no edital, deverá ser retomado antes da avaliação, salvo orientação expressa diferente do professor.
12. Confirmar a situação do prazo acadêmico originalmente indicado para 09/11/2026.

### 18.3 Histórico — critérios do checkpoint inicial

O próximo registro de progresso deve distinguir claramente: **(a)** pastas de backend realmente criadas, **(b)** frontend gerado e aberto no navegador, **(c)** API Express testada, **(d)** Docker executando contêiner, **(e)** repositório local ligado ao GitHub e atualizado. Nenhum desses cinco está comprovado nesta revisão.

**Definição de pronto da primeira entrega:** qualquer integrante consegue, seguindo o README, iniciar a aplicação local, navegar no catálogo, cadastrar ferramenta, solicitar aluguel/empréstimo, aprovar um pedido, observar a prevenção de sobreposição e mostrar persistência, além de apresentar GitHub, Kanban e a documentação da IA.

---

## 19. Rastreabilidade e decisões de engenharia

### 19.1 Do requisito à implementação e à evidência

Os caminhos abaixo são relativos à raiz. Os arquivos de teste são executáveis;
a matriz de resultados e as validações manuais pendentes ficam em TESTES.md.

| Requisito | Implementação principal | Evidência e limite |
|---|---|---|
| RF-01/02/03 — catálogo, busca, filtros e detalhes | `backend/src/services/ferramentas.js`; `frontend/src/components/Marketplace.jsx` | Teste “catálogo filtra e detalhes públicos omitem endereço completo”; revisão visual pendente. |
| RF-04/05/06 — criar, editar e desativar | `backend/src/services/ferramentas.js` | Testes de endereço/preço, propriedade e desativação; histórico mantido. |
| RF-07 — conta autenticada | `backend/src/middlewares/autenticacao.js`; `backend/src/routes/autenticacao.js`; `frontend/src/components/Autenticacao.jsx`; `frontend/src/App.jsx` | Dez testes de autenticação e suíte de marketplace com sessões reais; seção 20. |
| RF-08/09/10 — solicitar, gratuito e cálculo | `backend/src/services/reservas.js`; `backend/src/utils/validacao.js` | Testes de 3 diárias e Decimal, mesma data gratuita, datas inválidas/passadas e reserva própria. |
| RF-11/12 — aprovação e conflitos | `decidirReserva` em `backend/src/services/reservas.js` | Teste de duas aprovações simultâneas com respostas 200/409; teste de períodos distintos. |
| RF-13/14/15/16 — painéis e transições | `backend/src/services/reservas.js`; componente `Reservas` | Testes de recusa/cancelamento/conclusão e consulta de histórico nos dois perfis. |
| RF-17 — mensagens e estados | `frontend/src/services/api.js`; componentes `Aviso` e `Estado`; middleware de erros em `app.js` | Erros HTTP testados; painel técnico de conexão removido por solicitação; revisão visual das mensagens de operação pendente. |
| RF-18 — persistência | `docker-compose.yml`; Prisma e migração inicial | Registro de diagnóstico e anúncios persistiram após reiniciar PostgreSQL; ensaio completo T-18 ainda pendente. |
| RF-19 — categoria digitada | `salvarFerramenta`; formulário do anúncio | Teste “Outra categoria cria, reutiliza nome normalizado e permite editar e filtrar”. |
| RF-20 — capa | `backend/src/middlewares/capa.js`; serviço de ferramentas; formulário e proxy Vite | Testes de upload, manutenção/substituição, bytes servidos e rejeições; prévia visual pendente. |
| RF-21/22/23 — dados, foto e senha do perfil | `backend/src/services/perfil.js`; `middlewares/foto-perfil.js`; `utils/conta.js`; `frontend/src/components/Perfil.jsx` e `Avatar.jsx` | Nove testes em `backend/test/perfil.test.js`: propriedade, validação, rotação de sessões e uploads concorrentes; revisão visual completa pendente. |
| RF-24/25 — reputação e avaliações | `backend/src/services/reputacao.js` e `estatisticas.js`; `frontend/src/components/Reputacao.jsx` e `Marketplace.jsx` | `backend/test/reputacao.test.js`: participação, conclusão, notas, médias separadas, duplicidade e concorrência. |
| RF-26 — denúncias privadas | `backend/src/services/reputacao.js`; rotas de reputação; `Perfil.jsx` e `Reputacao.jsx` | `backend/test/reputacao.test.js`: alvo derivado, motivos, privacidade e unicidade; decisões cobertas também em `administracao.test.js`. |
| RF-27/28 — administração e suspensões | `backend/src/services/administracao.js`; `utils/status-conta.js`; middleware de autenticação; `scripts/configure-admin.js`; `Administracao.jsx` | `backend/test/administracao.test.js`: papel consultado no banco, motivo, auditoria, revogação, expiração e decisões concorrentes; painel visual pendente. |
| RF-29 — notificações pessoais | `backend/src/services/notificacoes.js`; serviços de reservas/reputação/administração; `frontend/src/components/Notificacoes.jsx` e `App.jsx` | `backend/test/administracao.test.js`: destinatários, transação, ausência de duplicação e leitura restrita; contador/polling visual pendente. |
| RNF-09 — hospedagem | `render.yaml`; `frontend/vercel.ts`; `backend/src/lib/ambiente.js`, `armazenamento.js`; middleware `proxy.js`; Prisma config e migração RLS | `backend/test/hospedagem.test.js` e `storage-integracao.test.js`; preservação local, frontend Ready, API Live, health/db e login/reload verificados; uploads e ensaio completo da nuvem pendentes em TESTES.md. |
| RN-09 — endereço público | `ferramentaPublica` e `apresentar` no backend | Testes confirmam omissão pública e acesso do solicitante na aprovada. |
| Execução Windows e erro de porta | `backend/src/server.js`; comandos no README | Teste de regressão de porta ocupada; registros IA-09/15. |

Todos os testes de marketplace citados estão em
[marketplace.test.js](../backend/test/marketplace.test.js). Relações/Decimal/DATE
estão em [database.test.js](../backend/test/database.test.js), e inicialização em
[server.test.js](../backend/test/server.test.js).

### 19.2 Decisões, alternativas e consequências

| Decisão | Motivo e alternativa considerada | Consequência / evidência |
|---|---|---|
| Cadastro/login com sessão no PostgreSQL | Evolução autorizada em 08/12/2026; cookie opaco permite revogar a sessão no logout. | Substitui decisão histórica de perfis demo; dez testes de autenticação e permissões existentes verificadas. |
| React com navegação por estado | Poucas telas; evitar dependência extra de roteamento neste MVP. | Páginas centralizadas em App/Marketplace; sem URLs por tela. |
| Cálculos no servidor com Decimal e DATE | Evitar total adulterado e diferenças de arredondamento/fuso. | Cliente exibe prévia, API é autoridade; testes monetários e de datas. |
| Bloquear a ferramenta em transação | Uma checagem fora da transação não impediria aprovações simultâneas. | PostgreSQL serializa o fluxo da API; SQL direto pode ignorar a regra. |
| Desativação lógica e estados finais | Evitar quebrar relações e perder histórico. | Não há exclusão física nem tela de reativação. |
| Categoria/arquivo no próprio cadastro | Incorporar feedback do estudante sem criar administração ou galeria. | Upload local, uma capa e categoria normalizada; sem serviços externos. |
| Manter história sem tratá-la como estado atual | Demonstrar evolução e revisão crítica da IA. | Checkpoints antigos identificados como históricos e retomada atual explícita. |

### 19.3 Função de cada documento

| Documento | Responsabilidade |
|---|---|
| `README.md` | Entrada do projeto, instalação/execução, comandos e solução de problemas. |
| Este documento | Requisitos, escopo, modelo, arquitetura, decisões, rastreabilidade e limites da entrega. |
| `DOCUMENTACAO_IA.md` | Prompts reais, iterações, erros, correções, decisões e testes associados ao uso da IA. |
| `TESTES.md` | Resultados observados, cobertura, limitações e validações pendentes. |
| `AGENTS.md` | Instruções operacionais para agentes; não substitui os requisitos nem o relatório da dupla. |

**Fim da especificação original v1.3.** Revisão documental em 10/11/2026. Não considerar
uma aprovação técnica da IA como aprovação acadêmica ou revisão manual da dupla.

## 20. Evolução autorizada em 08/12/2026 — cadastro e login

Esta seção prevalece sobre decisões históricas de manter perfis demo. A equipe
quer transformar o protótipo em sistema funcional, começando por contas reais.
A implementação, o ajuste de senha e os cinco Markdown são consolidados em um
único commit local com autoria de Wendell-Aurelio, por autorização posterior
registrada no IA-26. O IA-27 registra o título `feat: adiciona login e cadastro`
e a tentativa de push não executada por recusa de permissão no ambiente.

### 20.1 Fluxo e requisitos

- Visitante vê Login ou Cadastro antes do sistema; não há acesso anônimo ao catálogo.
- Cadastro exige nome (2–100), e-mail (até 254), telefone com DDD e senha (8–100 caracteres). A tela informa somente o mínimo de 8; máximo mantido internamente, sem exibição ao usuário, por pedido de 08/12/2026. Login aceita até 128 para preservar contas criadas com a regra anterior.
- E-mail é aparado, convertido para minúsculas e único; cadastro duplicado retorna 409.
- Telefone aceita formatação, armazena somente dígitos: 10/11 dígitos com DDD e 55 opcional. Não há validação por SMS nem unicidade do telefone.
- Cadastro válido já autentica; login usa e-mail/senha; ambos exibem erros em português.
- Atualizar a página mantém sessão válida; sessão expirada leva de volta ao login na próxima requisição.
- Sair revoga a sessão no banco e limpa o cookie. Para usar outra conta, sair e entrar novamente.
- Permissões de anúncios/reservas usam req.usuario da sessão; IDs e header demo enviados pelo cliente não selecionam identidade.

### 20.2 Dados e migração

Usuario ganhou telefone e senhaHash. Ambos são opcionais somente para preservar
usuários antigos sem credenciais; a API exige esses dados em todo cadastro novo.
Sessao guarda tokenHash (PK), usuarioId (FK com cascade), expiraEm e createdAt,
com índices por usuário e expiração. Senhas não são retornadas em nenhuma resposta.

Migração adicional `20261208120000_autenticacao`, sem editar a migração inicial,
sem reset ou exclusão. E-mails antigos são normalizados na transação; se houver
colisão entre e-mails antigos, o erro exige análise, sem mesclar contas automaticamente.
Foram preservados os mesmos IDs de 2 usuários, 6 anúncios e 10 reservas locais.

Ana Teste (`ana@example.test`, telefone fictício 11900000001) e Bruno Teste
(`bruno@example.test`, 11900000002) receberam credenciais mantendo IDs 1/2.
A senha inicial vem de SEED_TEST_PASSWORD no backend/.env local, sem senha
funcional em exemplos ou documentação versionável. O seed preserva senha já
definida. `node --env-file=.env prisma/seed.js --usuarios` provisiona apenas as
contas; o seed completo continua disponível para instalação nova.

### 20.3 Decisões técnicas e limites

- scrypt nativo assíncrono, salt aleatório de 16 bytes, N=131072/r=8/p=1, hash de 64 bytes e comparação em tempo constante.
- Sessão opaca de 32 bytes aleatórios, armazenando apenas SHA-256 do token no PostgreSQL; expiração absoluta de oito horas.
- Cookie HttpOnly, SameSite=Strict, Path=/ e Secure em NODE_ENV=production. Sem token no localStorage.
- Sessão anterior do mesmo navegador é revogada no novo login. Sessões de outros dispositivos permanecem válidas até expiração/logout.
- Origin deve corresponder a protocolo/Host quando enviado; Sec-Fetch-Site cross-site é rejeitado em mutações. Proxy Vite preserva Host. Clientes HTTP sem Origin podem usar a API com cookie válido.
- Limite compartilhado login/cadastro: 30 tentativas por IP em 15 minutos, em memória. Reiniciar o processo reinicia esse limite; não é um limitador distribuído.
- Dados autenticados e respostas de autenticação têm Cache-Control: no-store.
- Rotas health continuam independentes; capas continuam acessíveis pelo caminho conhecido, assim como ilustrações. Esta etapa não implementa controle privado de mídia.
- Na conclusão desta etapa de login, recuperação/troca de senha e edição de conta eram futuras; a seção 21 registra a implementação posterior de edição e troca de senha. Recuperação sem a senha atual, confirmação de contatos, MFA, administração e implantação pública continuam futuras.

Referências: [Node 24 crypto](https://nodejs.org/docs/latest-v24.x/api/crypto.html),
[OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html),
[OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

### 20.4 Verificação

28 testes aprovados: dez de autenticação e 18 anteriores, com a suíte de
marketplace adaptada para sessões reais. Build React aprovado; schema Prisma
validado, cliente gerado e migração aplicada. Login das duas contas, leitura dos
próprios anúncios e logout validados via proxy Vite. Telas de login e cadastro e
navegação entre elas inspecionadas no Chrome; não foi submetido cadastro/login
pela interface nem validada largura de celular nesta conferência.

## 21. Meu perfil — implementação local de 08/12/2026

### 21.1 Escopo autorizado e situação do GitHub

O estudante aprovou a proposta de Meu perfil antes de avaliações e denúncias.
Esta melhoria integra a consolidação IA-32, publicada no commit 3904b50 conforme
IA-33, com autoria/coautoria descritas na seção 13.4. A evolução anterior de
login/cadastro foi publicada após nova autorização, no commit
0146f6acc54f0c33ec60073bedc69d2fb555d55a, autor Wendell-Aurelio (IA-28).
As referências anteriores a tentativa recusada descrevem o histórico do IA-27.

### 21.2 Comportamento

- Acesso pela aba Meu perfil e pelo nome/foto do cabeçalho, com sessão válida.
- GET/PUT sempre usam req.usuario.id; IDs, senhaHash, fotoUrl e avaliações enviados no corpo não selecionam outra conta nem sobrescrevem campos protegidos.
- Nome, e-mail e telefone seguem as validações do cadastro. Nome/foto do cabeçalho são atualizados após salvar; cancelar alterações restaura o último dado salvo.
- E-mail alterado exige senha atual e permanece único/normalizado. Novo e-mail passa a ser usado no login.
- Alterar senha exige senha atual, nova senha e confirmação; 8–100 caracteres, exibindo somente o mínimo de 8.
- Trocar e-mail/senha revoga todas as sessões da conta e cria outra para o navegador atual, dentro da mesma transação. Outros dispositivos precisam entrar novamente.
- Login serializa a emissão de sessão com mudanças de credenciais; verifica se o e-mail/hash ainda correspondem ao que foi autenticado.
- Foto opcional JPG/PNG/WebP até 5 MB; prévia antes de enviar, substituir/remover e cancelar escolha. Ausência/falha de imagem usa iniciais. Contatos não são acrescentados ao catálogo.
- Área de avaliação: media=null e quantidade=0 na resposta; UI mostra “Ainda sem avaliações”. Não existe atribuição de estrelas ou denúncia nesta etapa, nem valor de nota editável.

### 21.3 Modelo e API

Migração adicional `20261208150000_perfil` acrescenta fotoUrl opcional a Usuario.
Sem edição de migrações aplicadas, reset ou seed. Credenciais e dados anteriores
permanecem; comparação de hashes/IDs confirmou 3 usuários, 5 categorias,
6 ferramentas e 10 reservas preservados após migração e testes.

| Rota | Dados e resultado |
|---|---|
| GET /api/perfil | id, nome, email, telefone, fotoUrl, createdAt, avaliacao vazia |
| PUT /api/perfil | nome, email, telefone e senhaAtual se mudar e-mail; retorna perfil atualizado |
| PUT /api/perfil/senha | senhaAtual, senhaNova, confirmacaoSenha; retorna perfil e renova cookie |
| PUT /api/perfil/foto | multipart de uma imagem no campo foto; retorna perfil |
| DELETE /api/perfil/foto | Remove a referência e o arquivo anterior sem uso; retorna perfil |

Todas exigem autenticação e herdam a verificação de origem. Atualizações de dados
e senha usam o limitador já existente, compartilhado com cadastro/login.
Senha incorreta retorna 403 e duplicidade de e-mail 409; campos inválidos retornam
400. Nenhuma resposta contém senhaHash ou token de sessão.

### 21.4 Arquivos e consistência

Rotas em routes/perfil.js, regras em services/perfil.js, validação de conta
compartilhada em utils/conta.js e upload em middlewares/foto-perfil.js. Frontend:
components/Perfil.jsx e Avatar.jsx, integrado ao App e estilos existentes.

Uploads reutilizam o armazenamento local existente e validação básica por tipo e
assinatura PNG/JPEG/WebP, sem decodificação completa ou redimensionamento.
Mudanças da foto são serializadas por bloqueio da linha do usuário; falha de
transação remove novo arquivo. Após salvar, arquivo anterior só é removido
quando não referenciado por usuários ou ferramentas. Uploads seguem fora do Git.

Respostas antigas de perfil/autenticação não devem restaurar a conta após
logout nem sobrescrever nome/foto recém-salvos; App verifica a geração da sessão.
O seed preserva foto e senha existentes. Confirmação de contato, recuperação de
senha, perfil público, sistema real de avaliações e denúncias ficam futuros.

### 21.5 Verificação

Na entrega inicial do perfil, 37 testes aprovados, incluindo nove de perfil e os 28 anteriores. Build aprovado,
schema válido, cliente gerado e migração aplicada. Cobertura: propriedade,
validação, e-mail duplicado, senha atual, sessões, login com novas credenciais,
foto enviada/mantida/substituída/removida, rejeições e uploads concorrentes.
Tela de perfil inspecionada no Chrome; foto, edição e troca de senha verificadas
por HTTP em registros exclusivos de teste. Submissões completas e tamanho de
celular ainda precisam de revisão manual; não declarar aprovação da dupla.

## 22. Avaliações e denúncias — evolução local de 08/12/2026

Esta seção substitui a avaliação vazia fixa da entrega inicial do perfil.
A equipe autorizou avaliações de usuários e anúncios e denúncias apenas contra
usuários; login/painel administrativo e moderação foram adiados nessa fase e
implementados posteriormente na seção 23. Esta melhoria integra o commit
autorizado no IA-32 e publicado como 3904b50 no IA-33, com autoria/coautoria
expressamente solicitadas (seção 13.4).

### 22.1 Regras de avaliações

- Somente participantes de reserva CONCLUIDA podem avaliar, tanto aluguel quanto empréstimo gratuito.
- Cada participante avalia o outro usuário uma vez por reserva; alvo derivado no servidor, sem autoavaliação.
- Somente solicitante pode avaliar o anúncio, uma vez por reserva. Nota/comentário do anúncio são independentes dos da pessoa; uma reserva pode ter duas avaliações de pessoa e uma do anúncio.
- Nota inteira 1–5; comentário opcional até 500 caracteres. Branco vira nulo. Avaliações enviadas não possuem rota de edição/exclusão por usuário.
- Média calculada pelo banco sobre notas recebidas, arredondada para uma casa decimal; quantidade é número de avaliações, não número de avaliadores únicos. Sem notas, media=null e quantidade=0.
- Perfil/avaliações de usuário mostram reputação da pessoa; catálogo/Meus anúncios mostram reputação do anúncio. Detalhes permitem consultar as duas listas separadas.
- Listas visíveis a usuários autenticados, com nota/comentário/data e somente id/nome/foto do avaliador; não expõem contato, endereço, reserva ou denúncias.
- Anúncio desativado conserva avaliações e pode receber avaliação de reserva já concluída. A lista desse anúncio fica acessível ao dono ou solicitante que teve reserva; terceiros recebem 404.

### 22.2 Regras de denúncias e privacidade

- Somente participantes podem denunciar o outro usuário, em qualquer estado da reserva (pendente, aprovada, concluída, recusada ou cancelada).
- Uma denúncia por denunciante/reserva, sem auto-denúncia, troca de alvo ou denúncia de anúncio.
- Motivos: ferramenta não devolvida, anúncio diferente do combinado, cobrança indevida, comportamento inadequado e outro. Descrição obrigatória de 10–2000 caracteres.
- Status inicial ABERTA; modelo também prevê EM_ANALISE, RESOLVIDA e IMPROCEDENTE para a etapa administrativa futura. Nenhum usuário define/muda status pela API atual.
- Conta da pessoa mantém relações de denunciante/denunciado. Na interface, cada usuário só consulta denúncias enviadas e suas quantidades/em aberto. Denúncias recebidas não são expostas ao denunciado, a outros usuários nem como estatística pública.
- Denúncia não reduz nota, bloqueia conta ou gera punição automática. Não há administrador, análise automática, decisão ou fluxo de resolução implementados nesta etapa.

### 22.3 Modelo, concorrência e contratos

Migração aditiva `20261208180000_avaliacoes_denuncias`: AvaliacaoUsuario,
AvaliacaoAnuncio e DenunciaUsuario, com enums de motivo/status. FKs preservam
referências e impedem exclusões que apaguem histórico. Índices por alvo/data
suportam agregações/listas. CHECKs garantem nota 1–5 e pessoas distintas.

Unique (reservaId, avaliadorId) em avaliação de pessoa; unique reservaId em
avaliação de anúncio; unique (reservaId, denuncianteId) em denúncia. Decisões
usam transação e o bloqueio da ferramenta já usado nas reservas: participação,
estado e gravação são verificados no mesmo fluxo. Conflitos de envio retornam
409, inclusive simultâneos; autor/alvo/anúncio/status são definidos pelo servidor.
Participação/conclusão são regras da API, não garantias integrais de SQL direto.

| Rota | Função |
|---|---|
| POST /api/reservas/:id/avaliacao-usuario | nota e comentario; avalia o outro participante |
| POST /api/reservas/:id/avaliacao-anuncio | nota e comentario; solicitante avalia anúncio |
| POST /api/reservas/:id/denuncia | motivo e descricao; denuncia o outro usuário |
| GET /api/usuarios/:id/avaliacoes | Média/total e lista de avaliações de pessoa |
| GET /api/ferramentas/:id/avaliacoes | Média/total e lista de avaliações do anúncio |
| GET /api/denuncias/minhas | Somente denúncias do denunciante autenticado |

GETs paginados com pagina (1–10000), dez registros por página e ordenação por
createdAt/id decrescente. Não há GET geral/por ID, PATCH de denúncia ou endpoint
administrativo. Todos os endpoints exigem sessão; POSTs herdam proteção de origem.
GET perfil passou a agregar avaliacao e denuncias enviadas/em aberto; listas de
reservas incluem somente avaliações da pessoa e denúncias enviadas por ela,
além da nota de anúncio já enviada, para apresentar ações ainda disponíveis.

### 22.4 Implementação e verificação

Rotas em routes/reputacao.js; regras em services/reputacao.js; consultas de médias
e totais em services/estatisticas.js. Catálogo calcula agregados de anúncios em
lote; notas não ficam em campos editáveis de Usuario/Ferramenta. Frontend em
components/Reputacao.jsx, integrado a Marketplace/Perfil e estilos existentes.

47 testes aprovados: dez novos de reputação e os 37 anteriores. Build/schema/
geração/migração aprovados. Casos incluem permissão, estados, empréstimo/pago,
duas direções, alvos adulterados, extremos/inteiros, CHECK no banco, separação
das médias, privacidade, concorrência, paginação e histórico desativado.
Médias reais de teste 5/4/5 resultaram em 4,7; notas do anúncio não mudaram a
média da pessoa e denúncias não alteraram reputação.

IDs/hashes dos dados anteriores preservados (3 usuários, 5 categorias,
6 ferramentas e 10 reservas). Avaliações/denúncias de teste foram limpas;
nenhuma nota/denúncia fictícia foi deixada em contas reais. Perfil e estados
vazios conferidos no Chrome; envios/conteúdo foram testados por HTTP. Revisão
visual completa dos formulários e em celular permanece pendente.

## 23. Administração, suspensões e notificações — 08/12/2026

Esta etapa foi expressamente autorizada após o adiamento descrito na seção 22.
Implementação incluída na consolidação autorizada no IA-32 e publicada no commit
3904b50 (IA-33), com dados antigos preservados. A única conta
acrescentada aos dados reais é o administrador solicitado, admin@adm.com,
com nome/telefone fictícios e senha somente no ambiente local.

### 23.1 Permissões e provisionamento

Usuario ganhou papel (USUARIO/ADMIN), statusConta (ATIVA/SUSPENSA_TEMPORARIA/
SUSPENSA_PERMANENTE), suspensoAte e motivoSuspensao. Defaults mantêm contas
existentes como usuários comuns ativos. Cadastro/perfil ignoram papel/status
enviados pelo cliente. Sessão consulta papel/status atuais no banco; token antigo
não conserva acesso administrativo após mudança de papel.

ADMIN é provisionado por script local `npm.cmd run admin:configure`, lendo
ADMIN_EMAIL/ADMIN_PASSWORD no backend/.env ignorado. Senha segue hash scrypt;
não foi embutida em código, exemplos ou documentação. Script preserva conta
administrativa existente e recusa promover conta comum com o mesmo e-mail.
Nesta instalação ele já foi executado. O e-mail configurado é reservado no cadastro.

Rotas /api/admin exigem sessão ativa e papel ADMIN. Painel permite pesquisar
usuários e filtrar situação; visualizar denúncias, contatos necessários à análise
e últimas 20 decisões do usuário. Não há exclusão, alteração de senha/e-mail de
terceiros ou promoção de papéis pelo painel. Administradores são protegidos de
advertência/suspensão/reativação pela API, evitando bloqueio da própria administração.

### 23.2 Moderação e suspensão

- Ações de conta: ADVERTENCIA, SUSPENSAO_TEMPORARIA, SUSPENSAO_PERMANENTE e REATIVACAO.
- Motivo obrigatório de 10–2000 caracteres. Temporária exige timestamp UTC ISO futuro, fornecido pelo formulário de data/hora local.
- Advertência gera notificação ao usuário, preservando acesso. Suspensões atualizam situação/motivo/prazo e revogam todas as sessões na mesma transação.
- Login só revela a suspensão depois de conferir credenciais. Mostra motivo e prazo em America/Sao_Paulo ou suspensão permanente. Senha incorreta mantém erro genérico.
- Expiração temporária é calculada ao consultar/autenticar: acesso retorna automaticamente após suspensoAte, sem agendador; histórico bruto permanece registrado. Filtros administrativos usam situação efetiva.
- Permanente significa acesso bloqueado por tempo indeterminado até reativação administrativa; não exclusão de dados.
- Anúncios de proprietários suspensos ficam fora do catálogo/detalhes e novos pedidos são rejeitados. Aprovação de solicitante suspenso é rejeitada. Reservas existentes não são apagadas nem canceladas automaticamente; participante ativo pode encerrar/cancelar conforme regras anteriores.
- Denúncia pode entrar EM_ANALISE, ser RESOLVIDA sem penalidade, IMPROCEDENTE ou gerar advertência/suspensão do denunciado. Penalidade fecha como RESOLVIDA. Estados finais rejeitam repetição; decisões concorrentes são serializadas pela linha da denúncia.
- AcaoModeracao registra administrador, usuário, denúncia opcional, tipo, motivo, prazo e data. Alteração, auditoria, decisão e notificações são transacionais.
- Denunciante vê status/motivo e recebe aviso. Detalhes de denúncias continuam restritos ao remetente e administradores; não se tornam estatística pública nem modificam notas automaticamente.

### 23.3 Notificações

Notificacao armazena destinatário, tipo, título, mensagem, reserva/denúncia opcionais,
lidaEm e createdAt. Destinatário sempre resolvido pelo servidor; listagem/leitura
filtradas pela sessão. Consulta em dez itens/página e contador de não lidas.
Leitura individual idempotente e leitura coletiva restrita à própria conta.

Eventos: nova solicitação ao proprietário; aprovação/recusa/cancelamento/conclusão
aos dois participantes; avaliações recebidas à pessoa/proprietário do anúncio;
nova denúncia aos administradores; decisões ao denunciante; advertência,
suspensão e reativação à conta afetada. Falha/duplicidade de uma operação não
deixa notificação de evento que não ocorreu. Não há mensagens retroativas,
e-mail/SMS, push externo ou exclusão de notificações nesta etapa.

Frontend consulta contador e lista aberta a cada 30 segundos e no foco da janela,
com limpeza de timers/abort ao sair. Advertência exibe motivo completo. Usuário
suspenso recebe motivo no login; notificações ficam disponíveis após retorno do acesso.

### 23.4 Modelo, rotas e validação

Migração aditiva `20261208200000_administracao_notificacoes`: campos de Usuario,
resolução da DenunciaUsuario, AcaoModeracao, Notificacao e enums. Preservados os
dados dos 3 usuários comuns, 5 categorias, 6 ferramentas, 11 reservas,
2 avaliações de pessoa, 1 avaliação de anúncio e 1 denúncia. Um ADMIN criado,
sem penalidade/notificação fictícia deixada nas contas reais após testes.

| Rota | Restrição e função |
|---|---|
| GET /api/admin/usuarios | ADMIN; busca nome/e-mail, situação, paginação |
| GET /api/admin/usuarios/:id | ADMIN; dados e últimas 20 decisões |
| POST /api/admin/usuarios/:id/acao | ADMIN; acao, motivo e suspensoAte quando temporária |
| GET /api/admin/denuncias | ADMIN; filtro de status e paginação |
| POST /api/admin/denuncias/:id/decisao | ADMIN; acao/motivo/prazo; não permite trocar denunciado |
| GET /api/notificacoes | Própria conta; lista paginada |
| GET /api/notificacoes/resumo | Própria conta; não lidas |
| PUT /api/notificacoes/:id/lida | Própria conta; 404 para registro de outra pessoa |
| PUT /api/notificacoes/lidas | Própria conta; marca não lidas |

59 testes aprovados: 12 de administração/notificações e 47 anteriores. Cobertura
de permissão/elevação indevida, notificações transacionais e privadas, decisões,
auditoria, motivos/datas, suspensões por conta/denúncia, revogação, expiração,
reativação e concorrência. Build/schema/geração/migração aprovados. Admin real
autenticou e acessou usuários, denúncias e notificações via proxy do frontend;
nenhuma decisão foi aplicada aos registros reais durante a verificação.
Revisão visual completa do painel, formulários e celular permanece pendente.

## 24. Hospedagem — adaptação autorizada em 08/12/2026

### 24.1 Preservação e escopo

A versão funcional foi publicada no commit 3904b50f3119b306d90d694e6c559f44c228e4e3.
Depois da autorização específica, a tag anotada backup-pre-hospedagem-2026-12-08
e feature/hospedagem foram publicadas no mesmo ponto. A branch ativa para todo
o trabalho posterior é feature/hospedagem; main não recebeu merge ou novo commit.
Autoria e histórico foram preservados. IA-33 documenta a preparação Git e IA-34
a adaptação. Uma tag não inclui banco, arquivos ignorados ou fotos locais.

### 24.2 Arquitetura adotada

```text
Navegador HTTPS
  -> Vercel (React estático; /api no mesmo domínio)
     -> proxy com x-fc-proxy-secret e cache desabilitado
        -> Render (Express + Prisma + sessões)
           -> Supabase PostgreSQL (TLS, Session pooler)
           -> Supabase Storage (capas e fotos)
```

- Vercel: frontend/vercel.ts, Root Directory frontend. BACKEND_URL é uma origem
  HTTPS, sem /api, e API_PROXY_SECRET tem pelo menos 32 caracteres. Rotas nativas
  injetam o segredo apenas no upstream; ele não integra o bundle React. O transform
  usa args '$API_PROXY_SECRET' e env ['API_PROXY_SECRET'], resolvidos pela Vercel.
- Render: render.yaml aponta explicitamente para feature/hospedagem, root backend,
  Node 24, plano free e deploy automático desligado. API usa HOST=0.0.0.0 e PORT
  da plataforma. Build instala dependências pelo lockfile e gera Prisma.
- start:cloud valida configuração, aplica migrations por deploy, garante ADMIN
  de forma idempotente e inicia a API; não cria anúncios/contas de demonstração,
  reseta banco ou modifica contas existentes. ADMIN_PASSWORD da nuvem exige 12–100.
- APP_ORIGIN fixa o domínio HTTPS autorizado. Cookie mantém HttpOnly/Strict,
  Secure em produção e sem Domain. O cliente continua com credentials same-origin;
  não foi introduzido token em localStorage nem CORS irrestrito.
- Em produção, /api exige segredo do proxy, exceto os dois health checks. IP
  encaminhado pela Vercel só é considerado após autenticar o proxy; o rate limit
  continua por processo e deve ser revisto antes de escalar horizontalmente.
- API retorna no-store e a rota Vercel desliga cache de rewrites. Hash scrypt
  mantém formato/custo anteriores, com no máximo duas derivações simultâneas
  em produção; excesso recebe 503 temporário, evitando consumo excessivo de RAM.
- Frontend compilado aguarda até 90 segundos por chamada para o despertar do
  plano gratuito; desenvolvimento local mantém 10 segundos. Não há retry de POST.

### 24.3 Banco e imagens

DATABASE_URL configura o PrismaPg em runtime; DIRECT_URL, se preenchida, configura
o CLI Prisma. Recomenda-se Session pooler/5432 em ambos para o serviço persistente
e compatibilidade IPv4. Conexão direta também é possível onde houver IPv6.
Transaction pooler/6543 não é usado para migrations. Runtime exige verificação
TLS em produção, com DATABASE_SSL_CA opcional; CLI usa parâmetros TLS da sua URL.

A migração aditiva 20261208230000_protecao_data_api habilita RLS nas dez tabelas,
sem políticas públicas e sem FORCE RLS. O usuário do Prisma deve ser proprietário
das tabelas; autenticação/permissões continuam no Express. Desativar Data API no
Supabase, pois ela não participa do sistema. Nenhuma migração antiga foi editada.

UPLOAD_STORAGE=local mantém uploads de desenvolvimento. Em produção é obrigatório
supabase, com SUPABASE_URL, SUPABASE_STORAGE_BUCKET e SUPABASE_SECRET_KEY
somente no backend. O bucket é público para leitura, restrito a JPG/PNG/WebP até
5 MB, sem políticas públicas de escrita. A API verifica a assinatura da imagem,
gera UUID e envia bytes via HTTPS. Banco guarda a URL pública; atualização/remoção
verificam referências antes de apagar e só operam no projeto/bucket configurado.

Capas remotas são mantidas na edição sem arquivo novo; a interface distingue
capas enviadas das três ilustrações locais. Falha do provedor retorna 503 sem
expor credenciais e preserva o registro anterior, sem fallback para disco efêmero.
As pastas locais existentes continuam disponíveis e não foram apagadas ou migradas.

**Atualização IA-36:** o projeto real usa chaves atuais `sb_secret`, enviadas ao
Storage somente no header `apikey`; não são JWT e não devem ser usadas como
Bearer. SUPABASE_SERVICE_ROLE_KEY fica como fallback de compatibilidade.
Nenhuma chave real é enviada ao frontend ou versionada. O bucket `imagens` foi
criado no projeto qvibokxntsfbldadvpjk, região us-east-1, com leitura pública,
tipos JPG/PNG/WebP e limite de 5 MB. Não há políticas públicas de escrita.
Na etapa IA-36 não houve migração remota. No IA-37 foram aplicadas as seis
migrations sem seed/reset/importação; dados locais permanecem preservados.

**Implantação IA-37:** API online em https://ferramentacompartilhada-api.onrender.com,
com health/db aprovado. PrismaPg exigiu configurar DATABASE_SSL_CA com o certificado
público oficial Supabase Root 2021; validação de certificado e hostname mantidas.
Vercel ferramenta-compartilhada criada, produção ligada a feature/hospedagem.
Primeiro deploy rejeitou args do transform; correção referencia a variável pela
plataforma em vez de serializar seu valor. O resultado posterior está abaixo.

### 24.4 Verificação e pendências

Após a correção publicada em 7db2859, a Vercel marcou Ready e atribuiu o domínio
https://ferramenta-compartilhada.vercel.app/. Produção acompanha feature/hospedagem;
API no Render permanece em b61be32, com deploy automático Off. O proxy foi
verificado pelo login administrativo, manutenção da sessão após reload, consulta
de usuários e notificações vazias. Perfil e tela de login foram observados.

Health/db do Render retornou status ok/banco PostgreSQL. A suíte completa anterior
tem 72 aprovações; os 10 testes de hospedagem passaram após corrigir o transform.
Storage continua simulado na suíte: tentativa real de selecionar foto foi
interrompida pela ferramenta de computador; nenhum upload foi declarado aprovado.

Faltam upload/remoção e persistência de imagens após redeploy, cadastro e
fluxo completo na nuvem, inspeção detalhada de cookies/headers/IP e celular.
No IA-40, a equipe autorizou registrar o acesso administrativo de avaliação no
README; login, consulta da sessão e logout HTTP foram validados em 09/12/2026.
Não houve troca de senha. As orientações anteriores sobre incidente de entrada
permanecem no histórico, sem presumir alteração de credenciais.

O README concentra execução/manutenção e TESTES.md reúne as evidências. Não usar
produção para executar a suíte local. A exceção de documentação do IA-40 é somente
o acesso de avaliação no README; credenciais de infraestrutura continuam privadas.

### 24.5 Coexistência dos ambientes e preservação dos dados

- **Local:** Vite 5173 → Express 3000 → PostgreSQL 16 no Docker; imagens no disco.
  Última consulta: Docker saudável, 4 usuários, 6 ferramentas e 11 reservas;
  health/db e frontend HTTP 200. Essa verificação usou feature/hospedagem ativa,
  sem trocar de branch para testar novamente a main.
- **Nuvem:** Vercel → Render → Supabase PostgreSQL/Storage. Banco criado vazio,
  com seis migrações e bootstrap do administrador, sem seed nem importação local.
  Cadastros posteriores pertencem somente a esse ambiente; contagem atual não
  foi levantada nesta revisão.
- Não há sincronização automática entre os ambientes. Alterar um anúncio,
  conta ou senha em um deles não modifica o outro.
- Main/tag preservam código versionado, não um backup de banco, .env ou uploads.
  Qualquer transferência futura exige backup e conferência próprios, sem reset.

Histórico das melhorias desde o MVP demo:
[UPGRADES DO PROJETO.md](<UPGRADES DO PROJETO.md>).

## 25. Avaliação acadêmica e preparação final — IA-40

O [README](README.md) contém site, e-mail e senha da conta administrativa hospedada para o
professor, por autorização expressa. É um acesso ao sistema, independente do
administrador local e das credenciais de PostgreSQL/Supabase/proxy.
O papel ADMIN permite consultar usuários/denúncias e aplicar moderação com motivo;
o roteiro orienta usar contas de teste. Somente o README guarda a credencial.

Em 09/12/2026, login, consulta de sessão e logout passaram por HTTP no domínio
Vercel. Isso valida o acesso informado, sem comprovar o fluxo inteiro da interface.
Os seis Markdown de cada branch foram revisados conforme seu código. IA-39 já
foi registrado em commits locais; IA-40 solicita novo commit de título hospedagem
em cada branch e preparação para envio. Sem merge, alteração da tag ou push.
