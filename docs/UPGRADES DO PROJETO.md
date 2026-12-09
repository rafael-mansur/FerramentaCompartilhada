# UPGRADES DO PROJETO

**Projeto:** FerramentaCompartilhada
**Atualização:** 09/12/2026

Este documento apresenta a evolução do primeiro MVP acadêmico com perfis de
demonstração até o sistema com contas reais, reputação, administração e hospedagem.
As etapas de novembro e dezembro seguem os registros reais da
[documentação de IA](DOCUMENTACAO_IA.md), sem atribuir datas ou entregas inventadas.
Regras detalhadas estão na [documentação-mestre](DOCUMENTACAO_MESTRE.md);
resultados e limitações de validação ficam em [TESTES.md](TESTES.md).

**Versão hospedada: [abrir FerramentaCompartilhada](https://ferramenta-compartilhada.vercel.app/).**
Para rodar a versão local, consulte o [README](README.md).

**Escopo da main:** este é o histórico global de melhorias. Recursos funcionais
até administração/notificações estão nesta branch; as adaptações de hospedagem,
RLS e testes extras pertencem somente à feature/hospedagem. IA-39 atualiza os
Markdown nas duas, sem trazer o código da feature para main.

## 1. Ponto de partida: MVP com demonstrações

O primeiro sistema funcional, registrado em novembro de 2026 no IA-14, rodava
localmente com React/Vite, Express, Prisma e PostgreSQL 16 via Docker Compose.
Ele já tinha catálogo, filtros, categorias, cadastro/edição/desativação de
anúncios, solicitações de reserva e decisão do proprietário.

Ana e Bruno eram perfis fictícios selecionados no cabeçalho, sem login ou senha.
O seed trazia uma furadeira, uma escada e um kit de jardinagem, com ilustrações
locais. O foco era demonstrar o fluxo acadêmico, sem contas individuais reais.

As regras centrais já existiam: empréstimo gratuito em uma única data, aluguel
com diárias inclusivas calculadas no servidor, endereço obrigatório, catálogo
mostrando apenas bairro/cidade, proibição de reservar o próprio anúncio e
bloqueio de aprovações com datas conflitantes. Essas regras foram preservadas.

## 2. Reservas mais completas

**Melhoria:** permitir cancelar uma reserva já aprovada tanto por quem anunciou
quanto por quem solicitou. Antes, o cancelamento era limitado à reserva pendente.

- Estado CANCELADA e histórico preservados.
- Datas liberadas para outra reserva após cancelar.
- Somente participantes podem agir; estados finais não são alterados livremente.
- Mantidos aprovação/recusa pelo dono, conclusão após a devolução e prevenção
  de conflitos, inclusive em pedidos concorrentes.

**Referência:** IA-16; requisitos e transições na documentação-mestre.

## 3. Categorias e capas personalizadas

**Melhoria:** anúncios deixaram de depender apenas das categorias e ilustrações
predefinidas da demonstração.

- Opção de digitar outra categoria; normalização/reutilização evita duplicação.
- Envio de uma capa pelo computador, com prévia, substituição e remoção.
- Imagens JPG, PNG ou WebP até 5 MB, com validação de tipo e conteúdo.
- Edição sem nova imagem preserva a capa; anúncio sem capa pode usar ilustração.
- No ambiente local, arquivos ficam em `backend/uploads/`; posteriormente,
  produção ganhou armazenamento persistente no Supabase.

**Referência:** IA-17 e IA-34/36.

## 4. Execução e interface mais claras

- Corrigida a mensagem de API disponível antes da confirmação de abertura da
  porta; conflito EADDRINUSE passou a orientar o encerramento da execução anterior.
- Removido o indicador técnico de conexão da interface, por solicitação do
  estudante; mensagens de erro, carregamento, estados vazios e tentativa de
  carregar novamente foram mantidos.
- Documentados comandos para iniciar banco/backend/frontend e distinguir falha
  da API de indisponibilidade do banco.
- Verificados cenários de interrupção/restauração sem remover o volume Docker.

**Referências:** IA-15, IA-20 e IA-21.

## 5. Cadastro, login e logout reais

**Melhoria principal:** o seletor de perfis demo foi substituído por telas de
login e cadastro antes do acesso ao marketplace.

- Cadastro com nome, e-mail único, telefone com DDD e senha.
- Senha de 8 a 100 caracteres; a interface informa somente o mínimo de 8.
- Senhas protegidas com scrypt e salt; não são guardadas em texto simples.
- Sessões no PostgreSQL por oito horas e cookie HttpOnly/SameSite=Strict;
  logout revoga a sessão. Na nuvem, o cookie também usa Secure.
- Identidade e permissões vêm da sessão, sem aceitar um perfil escolhido no
  cliente como autorização para agir por outra pessoa.
- Ana e Bruno passaram a ser contas completas de teste local, preservando IDs
  e vínculos. Seus dados não foram copiados automaticamente para a nuvem.

**Referências:** IA-24/25 e publicação em `0146f6a` no IA-28.

## 6. Meu perfil

- Aba para editar nome, e-mail e telefone da própria conta.
- Foto opcional, com prévia, substituição, remoção e iniciais quando ausente.
- Troca de senha com senha atual, nova senha e confirmação.
- Troca de e-mail também exige a senha atual.
- Mudança de credenciais revoga outras sessões e renova a sessão atual.
- Perfil passou a reunir reputação real, avaliações recebidas e denúncias
  enviadas, depois da implementação desses recursos.

**Referência:** IA-29, com integração posterior no IA-30.

## 7. Avaliações de usuários e anúncios

**Melhoria:** reputação baseada nas utilizações reais registradas no sistema.

- Notas inteiras de 1 a 5 estrelas e comentário opcional de até 500 caracteres.
- Avaliações somente após reserva CONCLUIDA, em aluguel ou empréstimo gratuito.
- Os dois participantes podem avaliar um ao outro, uma vez por participante/reserva.
- Somente o solicitante avalia o anúncio, separadamente da pessoa.
- Média e quantidade calculadas no banco; não há notas inventadas ou editáveis
  no formulário do perfil.
- Catálogo, detalhes e perfil mostram a reputação correspondente, com listas
  paginadas e indicação de ausência de avaliações.
- Restrições e transações impedem duplicidades e avaliação de terceiros.

**Referência:** IA-30.

## 8. Denúncias privadas contra usuários

- Participantes podem denunciar o outro usuário de uma reserva, inclusive
  antes de sua conclusão; não é uma denúncia pública do anúncio.
- Motivo e descrição obrigatórios; uma denúncia por denunciante/reserva.
- Autor, denunciado e vínculo são definidos no servidor a partir da sessão e
  da reserva. O cliente não escolhe livremente o alvo ou o estado da denúncia.
- Usuário acompanha somente suas denúncias enviadas; administrador consulta
  as recebidas pelo sistema.
- Denúncias não alteram automaticamente estrelas nem geram punição por quantidade.

**Referência:** IA-30, seguido do painel de análise no IA-31.

## 9. Administração e moderação

- Papel ADMIN separado de usuário comum; cadastro/perfil não promovem contas.
- Painel para consultar usuários e denúncias e acompanhar decisões.
- Advertência com motivo obrigatório, enviada como mensagem ao usuário.
- Suspensão temporária com prazo, suspensão permanente e reativação.
- Suspensões revogam sessões e bloqueiam login com motivo e prazo quando houver;
  a temporária expira automaticamente.
- Histórico de moderação, decisão e notificação gravados na mesma transação.
- Proteção de contas administrativas contra penalidades pela API.
- Provisionamento do administrador por ambiente, sem senha funcional no Git;
  inicialização na nuvem preserva conta administrativa existente.

**Referência:** IA-31; consolidação da versão funcional em `3904b50` no IA-32/33.

## 10. Notificações pessoais

- Aba com avisos de solicitações e mudanças nas reservas, avaliações e decisões
  administrativas, incluindo advertências e suspensões.
- Contador de não lidas, leitura individual e marcação de todas como lidas.
- Paginação e atualização periódica a cada 30 segundos e ao voltar à janela.
- Acesso restrito ao destinatário; eventos e mensagens persistem no banco.

**Referência:** IA-31.

## 11. Hospedagem e manutenção da versão local

**Melhoria:** acesso pela internet sem exigir iniciar o projeto no computador
de quem vai utilizá-lo, mantendo a instalação local para desenvolvimento.

| Parte | Local | Hospedada |
|---|---|---|
| Frontend | React/Vite em `127.0.0.1:5173` | Vercel |
| Backend | Express em `127.0.0.1:3000` | Render |
| Banco | PostgreSQL 16 no Docker | Supabase PostgreSQL |
| Imagens | Pasta de uploads local | Supabase Storage |

- API relativa no frontend e proxy Vercel → Render com chave privada, mantendo
  autenticação no mesmo domínio e sem expor segredos no bundle React.
- Origem HTTPS exata, cookie Secure/HttpOnly/Strict, respostas pessoais sem cache
  e verificação do certificado/hostname do banco.
- Certificado oficial Supabase configurado no Render e conexão pelo Session pooler.
- Bucket `imagens` com leitura pública, JPG/PNG/WebP até 5 MB e escrita pela API.
- Compatibilidade com a chave atual `sb_secret`, usada somente no backend.
- Migração de RLS nas dez tabelas, sem políticas públicas de acesso aos dados.
- Inicialização valida o ambiente, aplica migrações e provisiona ADMIN sem seed/reset.
- IP encaminhado aceito após autenticar o proxy, limite de derivações de senha
  simultâneas e espera de até 90 segundos no frontend de produção.
- Correção do transform Vercel para resolver o segredo por referência ao ambiente.

**Dados separados:** Supabase começou com um banco novo e o administrador; não
houve importação nem exclusão dos registros locais. Cadastros e alterações feitos
em um ambiente não sincronizam com o outro. O último teste local confirmou
4 usuários, 6 ferramentas e 11 reservas, além dos serviços respondendo normalmente.

**Referências:** IA-34–38. Na última observação, frontend Ready em `7db2859` e
backend Live em `b61be32`; login administrativo e sessão após reload funcionaram.
Upload real e persistência após redeploy continuam pendentes de validação.

## 12. Versionamento, documentação e verificações

- Primeira publicação do MVP no GitHub em `f6ae94a`, seguida de commits de evolução.
- Autoria Wendell-Aurelio e coautoria Rafael conforme as autorizações registradas;
  histórico anterior preservado, sem inventar commits retroativos.
- Base pré-hospedagem preservada na `main` e na tag
  `backup-pre-hospedagem-2026-12-08`, em `3904b50`. IA-39 autoriza atualizar
  somente Markdown nas duas branches: os commits documentais não mudam esse código
  nem a tag de segurança.
- Trabalho de nuvem isolado em `feature/hospedagem`, sem merge na `main`.
- Markdown centralizados em `docs/`: operação no README, requisitos na mestre,
  prompts no registro de IA, evidências em TESTES e regras de trabalho no AGENTS.
- Testes cresceram junto das funcionalidades: última suíte completa com
  72 aprovações; após corrigir o proxy, os 10 testes de hospedagem passaram.
  Testes da API usam contas/registros próprios e preservam os dados anteriores.
- Credenciais de infraestrutura, dependências, gerados e uploads permanecem fora
  do versionamento. No IA-40, a equipe autorizou somente o acesso administrativo
  de avaliação no README para o professor.

### Acesso para avaliação e revisão final

O [README](README.md) das duas branches passou a informar o login administrativo da versão
hospedada e um roteiro para o professor. Em 09/12/2026, login, consulta da sessão
e logout foram validados por HTTP; somente a sessão desse teste foi encerrada.
Commits locais IA-39 preservados; preparação final IA-40 solicita título
`hospedagem` nas duas branches, sem merge/push ou mudança no código.

## 13. Limites e próximos refinamentos

O sistema está publicado, mas isso não comprova todos os fluxos de produção.
Faltam concluir testes de fotos/capas, cadastro e fluxo completo de reservas,
avaliações, denúncias/moderação, inspeção detalhada de cookies/headers/IP,
persistência após redeploy e revisão em celular. Login, sessão e logout foram
validados por HTTP no IA-40; nenhuma troca de senha foi executada.

Recuperação de senha por e-mail, pagamentos integrados e chat não foram
implementados. Não são tratados aqui como melhorias entregues. O histórico
preserva o que já foi feito; a lista de evidências e pendências está em
[TESTES.md](TESTES.md).
