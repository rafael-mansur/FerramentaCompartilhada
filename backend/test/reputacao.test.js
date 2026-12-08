import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { once } from 'node:events';
import app from '../src/app.js';
import { getPrisma } from '../src/lib/prisma.js';
import { hoje } from '../src/utils/validacao.js';

const prisma = getPrisma();
const sufixo = randomUUID(), usuarios = [], ferramentas = [], reservas = [];
let server, base, dono, interessado, terceiro, categoria, paga, gratis;
async function pedir(path, usuario = interessado, method = 'GET', body) {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', ...(usuario ? { Cookie: usuario.cookie } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: r.status, data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] };
}
async function reserva(status = 'CONCLUIDA', ferramentaId = paga.id, solicitanteId = interessado.id) {
  const data = new Date(`${hoje()}T00:00:00Z`);
  const item = await prisma.reserva.create({ data: { ferramentaId, solicitanteId, dataRetirada: data, dataDevolucao: data, diarias: 1, valorTotal: ferramentaId === gratis.id ? '0' : '15', status } });
  reservas.push(item.id); return item;
}
const avaliar = (item, usuario = interessado, nota = 5, anuncio = false, extra = {}) => pedir(`/reservas/${item.id}/${anuncio ? 'avaliacao-anuncio' : 'avaliacao-usuario'}`, usuario, 'POST', { nota, comentario: 'Experiência de teste', ...extra });
const denunciar = (item, usuario = interessado, extra = {}) => pedir(`/reservas/${item.id}/denuncia`, usuario, 'POST', { motivo: 'OUTRO', descricao: 'Descrição fictícia para testar o registro.', ...extra });

before(async () => {
  server = app.listen(0, '127.0.0.1'); await once(server, 'listening'); base = `http://127.0.0.1:${server.address().port}`;
  async function conta(nome) {
    const r = await pedir('/auth/cadastro', null, 'POST', { nome, email: `${nome}-${sufixo}@example.test`, telefone: '11900000000', senha: 'Senha de teste reputacao 2026!' });
    assert.equal(r.status, 201); usuarios.push(r.data.id); return { ...r.data, cookie: r.cookie };
  }
  dono = await conta('Dono'); interessado = await conta('Interessado'); terceiro = await conta('Terceiro');
  categoria = await prisma.categoria.create({ data: { nome: `Reputacao ${sufixo}` } });
  for (const modalidade of ['ALUGUEL', 'EMPRESTIMO']) {
    const item = await prisma.ferramenta.create({ data: { titulo: `${modalidade} ${sufixo}`, descricao: 'Ferramenta exclusiva dos testes', proprietarioId: dono.id, categoriaId: categoria.id, modalidade,
      precoDiaria: modalidade === 'ALUGUEL' ? '15' : null, imagemUrl: '/imagens/furadeira.svg', cep: '00000000', logradouro: 'Rua Teste', numero: 's/n', bairro: 'Bairro Teste', cidade: 'Cidade Teste', uf: 'SC' } });
    ferramentas.push(item.id); if (modalidade === 'ALUGUEL') paga = item; else gratis = item;
  }
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
  const where = { reservaId: { in: reservas } };
  await prisma.notificacao.deleteMany({ where });
  await prisma.denunciaUsuario.deleteMany({ where }); await prisma.avaliacaoUsuario.deleteMany({ where }); await prisma.avaliacaoAnuncio.deleteMany({ where });
  await prisma.reserva.deleteMany({ where: { id: { in: reservas } } });
  await prisma.ferramenta.deleteMany({ where: { id: { in: ferramentas } } });
  if (categoria) await prisma.categoria.delete({ where: { id: categoria.id } });
  await prisma.usuario.deleteMany({ where: { id: { in: usuarios } } }); await prisma.$disconnect();
});

test('avaliações e denúncias exigem sessão e participação na reserva', async () => {
  const item = await reserva();
  for (const acao of ['avaliacao-usuario', 'avaliacao-anuncio', 'denuncia']) {
    const body = { nota: 5, motivo: 'OUTRO', descricao: 'Descrição de teste' };
    assert.equal((await pedir(`/reservas/${item.id}/${acao}`, null, 'POST', body)).status, 401);
    assert.equal((await pedir(`/reservas/${item.id}/${acao}`, terceiro, 'POST', body)).status, 403);
  }
  assert.equal((await pedir(`/usuarios/${dono.id}/avaliacoes`, null)).status, 401);
  assert.equal((await pedir('/denuncias/minhas', null)).status, 401);
  assert.equal((await avaliar({ id: 2147483647 })).status, 404);
});

test('somente concluídas permitem avaliações, mas participantes podem denunciar em todos os estados', async () => {
  for (const status of ['PENDENTE', 'APROVADA', 'CANCELADA', 'RECUSADA']) {
    const item = await reserva(status);
    assert.equal((await avaliar(item)).status, 409);
    assert.equal((await avaliar(item, interessado, 5, true)).status, 409);
    assert.equal((await denunciar(item)).status, 201);
    assert.equal((await denunciar(item, dono)).status, 201);
  }
});

test('participantes avaliam um ao outro em aluguel e empréstimo, sem escolher outro alvo', async () => {
  for (const ferramentaId of [paga.id, gratis.id]) {
    const item = await reserva('CONCLUIDA', ferramentaId);
    const a = await avaliar(item, interessado, 4, false, { avaliadoId: terceiro.id, avaliadorId: terceiro.id });
    const b = await avaliar(item, dono, 5);
    assert.equal(a.status, 201); assert.equal(b.status, 201);
    const registros = await prisma.avaliacaoUsuario.findMany({ where: { reservaId: item.id }, orderBy: { avaliadorId: 'asc' } });
    assert.ok(registros.some(r => r.avaliadorId === interessado.id && r.avaliadoId === dono.id));
    assert.ok(registros.some(r => r.avaliadorId === dono.id && r.avaliadoId === interessado.id));
    assert.equal((await avaliar(item)).status, 409);
  }
});

test('nota aceita apenas inteiros de 1 a 5 e comentário tem limite de 500', async () => {
  const item = await reserva();
  for (const nota of [0, 6, 2.5, '5', null]) assert.equal((await avaliar(item, interessado, nota)).status, 400);
  assert.equal((await avaliar(item, interessado, 3, false, { comentario: 'x'.repeat(501) })).status, 400);
  const semComentario = await avaliar(item, interessado, 1, false, { comentario: '   ' });
  assert.equal(semComentario.status, 201); assert.equal(semComentario.data.comentario, null);
  await assert.rejects(prisma.avaliacaoAnuncio.create({ data: { reservaId: item.id, ferramentaId: paga.id, avaliadorId: interessado.id, nota: 6 } }));
  assert.equal((await avaliar(item, dono, 5, false, { comentario: 'x'.repeat(500) })).status, 201);
  assert.equal((await pedir(`/reservas/${item.id}/avaliacao-usuario`, dono, 'PUT', { nota: 1 })).status, 404);
});

test('somente solicitante avalia anúncio, independentemente da avaliação do usuário', async () => {
  const item = await reserva();
  assert.equal((await avaliar(item, dono, 5, true)).status, 403);
  assert.equal((await avaliar(item, interessado, 2, true, { ferramentaId: gratis.id })).status, 201);
  assert.equal((await avaliar(item)).status, 201);
  const salvo = await prisma.avaliacaoAnuncio.findUniqueOrThrow({ where: { reservaId: item.id } });
  assert.equal(salvo.ferramentaId, paga.id); assert.equal(salvo.avaliadorId, interessado.id);
  assert.equal((await avaliar(item, interessado, 4, true)).status, 409);
});

test('médias de usuário e anúncio são separadas e respostas públicas omitem contatos e denúncias', async () => {
  const outroDono = terceiro;
  const item = await prisma.ferramenta.create({ data: { ...Object.fromEntries(Object.entries(paga).filter(([k]) => !['id', 'createdAt', 'updatedAt'].includes(k))), proprietarioId: outroDono.id, titulo: `Media ${sufixo}` } });
  ferramentas.push(item.id);
  for (const nota of [5, 4, 5]) {
    const r = await reserva('CONCLUIDA', item.id);
    assert.equal((await avaliar(r, interessado, nota)).status, 201);
    assert.equal((await avaliar(r, interessado, 1, true)).status, 201);
  }
  const usuario = await pedir(`/usuarios/${outroDono.id}/avaliacoes`);
  assert.equal(usuario.data.media, 4.7); assert.equal(usuario.data.quantidade, 3);
  const anuncio = await pedir(`/ferramentas/${item.id}/avaliacoes`);
  assert.equal(anuncio.data.media, 1); assert.equal(anuncio.data.quantidade, 3);
  const detalhe = await pedir(`/ferramentas/${item.id}`);
  assert.equal(detalhe.data.avaliacao.media, 1); assert.equal(detalhe.data.proprietario.avaliacao.media, 4.7);
  const perfil = await pedir('/perfil', outroDono);
  assert.deepEqual(perfil.data.avaliacao, { media: 4.7, quantidade: 3 });
  const catalogo = await pedir('/ferramentas'); assert.equal(catalogo.data.find(x => x.id === item.id).avaliacao.quantidade, 3);
  for (const conteudo of [usuario.data, anuncio.data]) {
    const json = JSON.stringify(conteudo);
    assert.doesNotMatch(json, /email|telefone|senhaHash|denuncia|reservaId|solicitanteId/);
  }
});

test('denúncia valida motivo/descrição, deriva denunciado e não permite definir status', async () => {
  const item = await reserva();
  for (const extra of [{ motivo: 'INVALIDO' }, { descricao: '' }, { descricao: 'curta' }, { descricao: 'x'.repeat(2001) }]) assert.equal((await denunciar(item, interessado, extra)).status, 400);
  const r = await denunciar(item, interessado, { denunciadoId: terceiro.id, denuncianteId: terceiro.id, status: 'RESOLVIDA' });
  assert.equal(r.status, 201); assert.equal(r.data.denunciado.id, dono.id); assert.equal(r.data.status, 'ABERTA');
  assert.equal((await denunciar(item)).status, 409);
  assert.equal((await pedir(`/denuncias/${r.data.id}`, interessado, 'PATCH', { status: 'RESOLVIDA' })).status, 404);
});

test('denúncias só aparecem para quem enviou e não reduzem a média do denunciado', async () => {
  const antes = await pedir('/perfil', terceiro);
  const item = await prisma.reserva.findFirstOrThrow({ where: { ferramenta: { proprietarioId: terceiro.id }, solicitanteId: interessado.id } });
  assert.equal((await denunciar(item)).status, 201);
  const minhas = await pedir(`/denuncias/minhas?usuarioId=${terceiro.id}`);
  assert.ok(minhas.data.denuncias.some(d => d.reserva.id === item.id));
  const recebidas = await pedir('/denuncias/minhas', terceiro);
  assert.equal(recebidas.data.quantidade, 0);
  const perfil = await pedir('/perfil', terceiro);
  assert.deepEqual(perfil.data.avaliacao, antes.data.avaliacao); assert.deepEqual(perfil.data.denuncias, { quantidade: 0, abertas: 0 });
  const reservasDono = await pedir('/reservas/recebidas', terceiro);
  assert.deepEqual(reservasDono.data.find(r => r.id === item.id).denuncias, []);
  const reservasSolicitante = await pedir('/reservas/minhas');
  assert.equal(reservasSolicitante.data.find(r => r.id === item.id).denuncias.length, 1);
  assert.ok((await pedir('/perfil')).data.denuncias.quantidade > 0);
});

test('envios concorrentes não duplicam avaliação de pessoa/anúncio ou denúncia', async () => {
  const item = await reserva();
  for (const anuncio of [false, true]) {
    const resultados = await Promise.all([avaliar(item, interessado, 5, anuncio), avaliar(item, interessado, 4, anuncio)]);
    assert.deepEqual(resultados.map(r => r.status).sort(), [201, 409]);
  }
  const resultados = await Promise.all([denunciar(item), denunciar(item)]);
  assert.deepEqual(resultados.map(r => r.status).sort(), [201, 409]);
});

test('avaliações são paginadas e anúncios desativados mantêm histórico sem exposição a terceiros', async () => {
  for (let i = 0; i < 11; i++) assert.equal((await avaliar(await reserva('CONCLUIDA', gratis.id), interessado, 4, true)).status, 201);
  const primeira = await pedir(`/ferramentas/${gratis.id}/avaliacoes`), segunda = await pedir(`/ferramentas/${gratis.id}/avaliacoes?pagina=2`);
  assert.equal(primeira.data.quantidade, 11); assert.equal(primeira.data.avaliacoes.length, 10); assert.equal(segunda.data.avaliacoes.length, 1);
  assert.equal(primeira.data.totalPaginas, 2);
  assert.equal((await pedir(`/ferramentas/${gratis.id}/avaliacoes?pagina=0`)).status, 400);
  await prisma.ferramenta.update({ where: { id: gratis.id }, data: { ativa: false } });
  assert.equal((await pedir(`/ferramentas/${gratis.id}/avaliacoes`, terceiro)).status, 404);
  assert.equal((await pedir(`/ferramentas/${gratis.id}/avaliacoes`, dono)).status, 200);
  assert.equal((await pedir(`/ferramentas/${gratis.id}/avaliacoes`)).data.quantidade, 11);
  const ultima = await reserva('CONCLUIDA', gratis.id);
  assert.equal((await avaliar(ultima, interessado, 5, true)).status, 201);
});
