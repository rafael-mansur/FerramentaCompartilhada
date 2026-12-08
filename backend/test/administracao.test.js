import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { once } from 'node:events';
import app from '../src/app.js';
import { getPrisma } from '../src/lib/prisma.js';
import { hoje } from '../src/utils/validacao.js';

const prisma = getPrisma(), sufixo = randomUUID();
const senha = 'Senha de testes administrativos 2026!';
const usuarios = [], reservas = [];
let server, base, admin, dono, cliente, outro, ferramenta, categoria, concluida;
async function pedir(path, usuario = admin, method = 'GET', body) {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', ...(usuario ? { Cookie: usuario.cookie } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: r.status, data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] };
}
async function entrar(usuario, senhaRecebida = senha) {
  const r = await pedir('/auth/login', null, 'POST', { email: usuario.email, senha: senhaRecebida });
  if (r.status === 200) usuario.cookie = r.cookie;
  return r;
}
async function reservar() {
  const r = await pedir('/reservas', cliente, 'POST', { ferramentaId: ferramenta.id, dataRetirada: hoje(), dataDevolucao: hoje() });
  assert.equal(r.status, 201); reservas.push(r.data.id); return r.data;
}
async function denuncia() {
  const item = await reservar();
  const r = await pedir(`/reservas/${item.id}/denuncia`, cliente, 'POST', { motivo: 'OUTRO', descricao: 'Ocorrência fictícia exclusiva do teste.' });
  assert.equal(r.status, 201); return r.data;
}
const agir = (usuario, acao, extra = {}) => pedir(`/admin/usuarios/${usuario.id}/acao`, admin, 'POST', { acao, motivo: 'Motivo fictício de moderação para o teste.', ...extra });
const decidir = (item, acao, extra = {}) => pedir(`/admin/denuncias/${item.id}/decisao`, admin, 'POST', { acao, motivo: 'Decisão administrativa fictícia para o teste.', ...extra });
before(async () => {
  server = app.listen(0, '127.0.0.1'); await once(server, 'listening'); base = `http://127.0.0.1:${server.address().port}`;
  async function conta(prefixo) {
    const r = await pedir('/auth/cadastro', null, 'POST', { nome: prefixo, email: `${prefixo}-${sufixo}@example.test`, telefone: '11900000000', senha, papel: 'ADMIN' });
    assert.equal(r.status, 201); assert.equal(r.data.papel, 'USUARIO'); usuarios.push(r.data.id); return { ...r.data, cookie: r.cookie };
  }
  admin = await conta('AdminTeste'); dono = await conta('DonoTeste'); cliente = await conta('ClienteTeste'); outro = await conta('OutroTeste');
  await prisma.usuario.update({ where: { id: admin.id }, data: { papel: 'ADMIN' } });
  categoria = await prisma.categoria.create({ data: { nome: `Admin ${sufixo}` } });
  ferramenta = await prisma.ferramenta.create({ data: { titulo: `Ferramenta ${sufixo}`, descricao: 'Exclusiva dos testes', modalidade: 'ALUGUEL', precoDiaria: '15', imagemUrl: '/imagens/furadeira.svg', proprietarioId: dono.id, categoriaId: categoria.id,
    cep: '00000000', logradouro: 'Rua Fictícia', numero: 's/n', bairro: 'Bairro Teste', cidade: 'Cidade Teste', uf: 'SC' } });
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
  await prisma.notificacao.deleteMany({ where: { OR: [{ usuarioId: { in: usuarios } }, { reservaId: { in: reservas } }] } });
  await prisma.acaoModeracao.deleteMany({ where: { OR: [{ administradorId: { in: usuarios } }, { usuarioId: { in: usuarios } }] } });
  const where = { reservaId: { in: reservas } };
  await prisma.denunciaUsuario.deleteMany({ where }); await prisma.avaliacaoUsuario.deleteMany({ where }); await prisma.avaliacaoAnuncio.deleteMany({ where });
  await prisma.reserva.deleteMany({ where: { id: { in: reservas } } });
  if (ferramenta) await prisma.ferramenta.delete({ where: { id: ferramenta.id } });
  if (categoria) await prisma.categoria.delete({ where: { id: categoria.id } });
  await prisma.usuario.deleteMany({ where: { id: { in: usuarios } } }); await prisma.$disconnect();
});

test('admin é papel no banco, não e-mail/header/corpo do cliente; usuários comuns não acessam painel', async () => {
  for (const path of ['/admin/usuarios', '/admin/denuncias', `/admin/usuarios/${dono.id}`]) {
    assert.equal((await pedir(path, null)).status, 401); assert.equal((await pedir(path, cliente)).status, 403);
  }
  const lista = await pedir(`/admin/usuarios?busca=${sufixo}`);
  assert.equal(lista.status, 200); assert.equal(lista.data.quantidade, 4);
  assert.doesNotMatch(JSON.stringify(lista.data), /senhaHash|tokenHash/);
  await prisma.usuario.update({ where: { id: admin.id }, data: { papel: 'USUARIO' } });
  try { assert.equal((await pedir('/admin/usuarios')).status, 403); }
  finally { await prisma.usuario.update({ where: { id: admin.id }, data: { papel: 'ADMIN' } }); }
  const perfil = await pedir('/perfil', cliente, 'PUT', { nome: cliente.nome, email: cliente.email, telefone: cliente.telefone, papel: 'ADMIN', statusConta: 'ATIVA' });
  assert.equal(perfil.status, 200); assert.equal(perfil.data.papel, 'USUARIO');
  assert.equal((await pedir(`/admin/usuarios/${dono.id}/acao`, cliente, 'POST', { acao: 'ADVERTENCIA', motivo: 'Tentativa sem permissão.' })).status, 403);
});

test('solicitação, aprovação e conclusão geram notificações transacionais aos participantes', async () => {
  concluida = await reservar();
  let itens = await prisma.notificacao.findMany({ where: { reservaId: concluida.id } });
  assert.equal(itens.length, 1); assert.equal(itens[0].usuarioId, dono.id); assert.equal(itens[0].tipo, 'NOVA_SOLICITACAO');
  assert.equal((await pedir(`/reservas/${concluida.id}/aprovar`, dono, 'PATCH')).status, 200);
  assert.equal((await pedir(`/reservas/${concluida.id}/concluir`, dono, 'PATCH')).status, 200);
  itens = await prisma.notificacao.findMany({ where: { reservaId: concluida.id } });
  assert.equal(itens.length, 5);
  assert.equal(itens.filter(n => n.tipo === 'RESERVA_CONCLUIDA').length, 2);
  assert.equal((await pedir(`/reservas/${concluida.id}/aprovar`, dono, 'PATCH')).status, 409);
  assert.equal(await prisma.notificacao.count({ where: { reservaId: concluida.id } }), 5);
});

test('notificações são privadas, leitura individual é idempotente e ler todas não afeta outra conta', async () => {
  const lista = await pedir('/notificacoes', dono); assert.equal(lista.status, 200); assert.ok(lista.data.naoLidas > 0);
  const item = lista.data.notificacoes[0];
  assert.equal((await pedir(`/notificacoes/${item.id}/lida`, cliente, 'PUT')).status, 404);
  assert.equal((await pedir(`/notificacoes/${item.id}/lida`, dono, 'PUT')).status, 200);
  const primeira = await prisma.notificacao.findUnique({ where: { id: item.id } });
  assert.equal((await pedir(`/notificacoes/${item.id}/lida`, dono, 'PUT')).status, 200);
  assert.deepEqual((await prisma.notificacao.findUnique({ where: { id: item.id } })).lidaEm, primeira.lidaEm);
  assert.equal((await pedir('/notificacoes/lidas', dono, 'PUT')).status, 200);
  assert.equal((await pedir('/notificacoes/resumo', dono)).data.naoLidas, 0);
  assert.ok((await pedir('/notificacoes/resumo', cliente)).data.naoLidas > 0);
});

test('avaliações recebidas de pessoa e anúncio notificam sem duplicar em reenvio', async () => {
  const pessoa = `/reservas/${concluida.id}/avaliacao-usuario`, anuncio = `/reservas/${concluida.id}/avaliacao-anuncio`;
  assert.equal((await pedir(pessoa, cliente, 'POST', { nota: 5 })).status, 201);
  assert.equal((await pedir(anuncio, cliente, 'POST', { nota: 4 })).status, 201);
  assert.equal((await pedir(pessoa, cliente, 'POST', { nota: 5 })).status, 409);
  assert.equal(await prisma.notificacao.count({ where: { reservaId: concluida.id, tipo: { in: ['AVALIACAO_USUARIO', 'AVALIACAO_ANUNCIO'] } } }), 2);
});

test('denúncia notifica administradores, pode entrar em análise e advertência exige motivo e avisa o usuário', async () => {
  const item = await denuncia();
  assert.ok(await prisma.notificacao.count({ where: { usuarioId: admin.id, denunciaId: item.id, tipo: 'DENUNCIA_RECEBIDA' } }));
  const lista = await pedir('/admin/denuncias?status=ABERTA');
  let apareceu = lista.data.denuncias.some(d => d.id === item.id);
  for (let pagina = 2; !apareceu && pagina <= lista.data.totalPaginas; pagina++) apareceu = (await pedir(`/admin/denuncias?status=ABERTA&pagina=${pagina}`)).data.denuncias.some(d => d.id === item.id);
  assert.ok(apareceu);
  assert.equal((await decidir(item, 'ADVERTENCIA', { motivo: '' })).status, 400);
  assert.equal((await decidir(item, 'INICIAR_ANALISE')).data.status, 'EM_ANALISE');
  const motivo = 'Advertência fictícia com motivo explícito.';
  const r = await decidir(item, 'ADVERTENCIA', { motivo }); assert.equal(r.status, 200); assert.equal(r.data.status, 'RESOLVIDA');
  const aviso = await prisma.notificacao.findFirst({ where: { usuarioId: dono.id, denunciaId: item.id, tipo: 'ADVERTENCIA' } });
  assert.ok(aviso.mensagem.includes(motivo));
  assert.equal((await prisma.usuario.findUnique({ where: { id: dono.id } })).statusConta, 'ATIVA');
  assert.equal((await decidir(item, 'ADVERTENCIA')).status, 409);
  assert.equal((await pedir('/denuncias/minhas', cliente)).data.denuncias.find(d => d.id === item.id).resolucaoMotivo, motivo);
  assert.ok((await pedir('/notificacoes', cliente)).data.notificacoes.some(n => n.tipo === 'DENUNCIA_ATUALIZADA'));
});

test('suspensão temporária revoga sessões, explica motivo/prazo no login e oculta anúncios', async () => {
  const ate = new Date(Date.now() + 3600000).toISOString();
  const motivo = 'Suspensão temporária fictícia para verificação.';
  assert.equal((await agir(dono, 'SUSPENSAO_TEMPORARIA', { suspensoAte: ate, motivo })).status, 200);
  assert.equal((await pedir('/perfil', dono)).status, 401);
  const login = await entrar(dono); assert.equal(login.status, 403); assert.equal(login.data.erro, 'CONTA_SUSPENSA'); assert.ok(login.data.mensagem.includes(motivo)); assert.match(login.data.mensagem, /até/);
  assert.equal((await entrar(dono, 'senha errada')).status, 401);
  assert.equal((await pedir(`/ferramentas/${ferramenta.id}`, cliente)).status, 404);
  assert.equal((await pedir(`/ferramentas?nome=${sufixo}`, cliente)).data.length, 0);
  assert.equal((await pedir('/reservas', cliente, 'POST', { ferramentaId: ferramenta.id, dataRetirada: hoje(), dataDevolucao: hoje() })).status, 409);
  assert.equal((await agir(dono, 'REATIVACAO')).status, 200); assert.equal((await entrar(dono)).status, 200);
  assert.equal((await pedir(`/ferramentas/${ferramenta.id}`, cliente)).status, 200);
  assert.ok((await pedir('/notificacoes', dono)).data.notificacoes.some(n => n.tipo === 'REATIVACAO'));
});

test('suspensão permanente bloqueia login até reativação e administradores são protegidos', async () => {
  assert.equal((await agir(cliente, 'SUSPENSAO_PERMANENTE')).status, 200);
  const login = await entrar(cliente); assert.equal(login.status, 403); assert.match(login.data.mensagem, /permanentemente/);
  assert.equal((await pedir('/notificacoes', cliente)).status, 401);
  assert.equal((await agir(admin, 'SUSPENSAO_PERMANENTE')).status, 403);
  assert.equal((await agir(cliente, 'REATIVACAO')).status, 200); assert.equal((await entrar(cliente)).status, 200);
});

test('suspensão temporária expirada permite login automaticamente sem apagar histórico', async () => {
  assert.equal((await agir(outro, 'SUSPENSAO_TEMPORARIA', { suspensoAte: new Date(Date.now() + 3600000).toISOString() })).status, 200);
  await prisma.usuario.update({ where: { id: outro.id }, data: { suspensoAte: new Date(Date.now() - 1000) } });
  assert.equal((await entrar(outro)).status, 200);
  const lista = await pedir(`/admin/usuarios?status=ATIVA&busca=${outro.email}`);
  assert.equal(lista.data.usuarios[0].statusConta, 'ATIVA');
  assert.ok((await pedir(`/admin/usuarios/${outro.id}`)).data.historico.length > 0);
});

test('decisões sem penalidade e improcedência encerram denúncia com motivo e sem suspensão', async () => {
  for (const [acao, status] of [['RESOLVER', 'RESOLVIDA'], ['IMPROCEDENTE', 'IMPROCEDENTE']]) {
    const item = await denuncia(); const r = await decidir(item, acao); assert.equal(r.status, 200); assert.equal(r.data.status, status);
    assert.ok(r.data.resolvidaEm); assert.ok(r.data.resolucaoMotivo);
    assert.equal((await prisma.usuario.findUnique({ where: { id: dono.id } })).statusConta, 'ATIVA');
  }
});

test('datas/motivos inválidos não geram decisão ou aviso; decisões simultâneas não duplicam penalidade', async () => {
  const antes = await prisma.acaoModeracao.count({ where: { usuarioId: dono.id } });
  for (const extra of [{ motivo: 'curto' }, { suspensoAte: new Date(Date.now() - 1000).toISOString() }, { suspensoAte: 'invalido' }]) {
    assert.equal((await agir(dono, 'SUSPENSAO_TEMPORARIA', extra)).status, 400);
  }
  assert.equal(await prisma.acaoModeracao.count({ where: { usuarioId: dono.id } }), antes);
  const item = await denuncia();
  const resultados = await Promise.all([decidir(item, 'ADVERTENCIA'), decidir(item, 'ADVERTENCIA')]);
  assert.deepEqual(resultados.map(r => r.status).sort(), [200, 409]);
  assert.equal(await prisma.notificacao.count({ where: { usuarioId: dono.id, denunciaId: item.id, tipo: 'ADVERTENCIA' } }), 1);
});

test('notificações são paginadas e histórico administrativo mantém ator/motivo sem expor credenciais', async () => {
  for (let i = 0; i < 12; i++) await prisma.notificacao.create({ data: { usuarioId: outro.id, tipo: 'ADVERTENCIA', titulo: `Teste ${i}`, mensagem: 'Notificação fictícia descartável.' } });
  const primeira = await pedir(`/notificacoes?usuarioId=${dono.id}`, outro);
  const segunda = await pedir('/notificacoes?pagina=2', outro);
  assert.equal(primeira.data.notificacoes.length, 10); assert.ok(segunda.data.notificacoes.length > 0);
  assert.ok(!primeira.data.notificacoes.some(a => segunda.data.notificacoes.some(b => a.id === b.id)));
  const historico = await pedir(`/admin/usuarios/${dono.id}`);
  assert.ok(historico.data.historico.every(h => h.administrador.id === admin.id && h.motivo.length >= 10));
  assert.doesNotMatch(JSON.stringify(historico.data), /senhaHash|tokenHash/);
});

test('suspensões decididas em denúncia atingem o denunciado e encerram o caso atomicamente', async () => {
  for (const acao of ['SUSPENSAO_TEMPORARIA', 'SUSPENSAO_PERMANENTE']) {
    const item = await denuncia();
    const r = await decidir(item, acao, { usuarioId: cliente.id, suspensoAte: new Date(Date.now() + 3600000).toISOString() });
    assert.equal(r.status, 200); assert.equal(r.data.status, 'RESOLVIDA');
    assert.equal((await entrar(dono)).status, 403);
    assert.equal((await pedir('/perfil', cliente)).status, 200);
    assert.equal(await prisma.notificacao.count({ where: { usuarioId: dono.id, denunciaId: item.id, tipo: 'SUSPENSAO' } }), 1);
    assert.equal((await decidir(item, acao, { suspensoAte: new Date(Date.now() + 3600000).toISOString() })).status, 409);
    assert.equal((await agir(dono, 'REATIVACAO')).status, 200); assert.equal((await entrar(dono)).status, 200);
  }
});
