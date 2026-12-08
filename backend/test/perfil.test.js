import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { once } from 'node:events';
import app from '../src/app.js';
import { getPrisma } from '../src/lib/prisma.js';
import { removerCapa } from '../src/middlewares/capa.js';

const prisma = getPrisma();
const sufixo = randomUUID();
const senhaInicial = 'Senha inicial de perfil 2026!';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=', 'base64');
const ids = [], fotos = new Set();
let server, base, conta, outra, cookie, email;
async function pedir(path, { method = 'GET', body, sessao = cookie, headers = {} } = {}) {
  const multipart = body instanceof FormData;
  const r = await fetch(`${base}/api${path}`, { method, headers: {
    ...(!multipart ? { 'Content-Type': 'application/json' } : {}), ...(sessao ? { Cookie: sessao } : {}), ...headers,
  }, ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}) });
  return { status: r.status, data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] };
}
const dados = (extra = {}) => ({ nome: 'Pessoa de Teste', email, telefone: '(11) 90000-0000', ...extra });
function foto(buffer = png, tipo = 'image/png') {
  const form = new FormData(); form.append('foto', new Blob([buffer], { type: tipo }), 'foto.png'); return form;
}
before(async () => {
  server = app.listen(0, '127.0.0.1'); await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
  async function cadastrar(prefixo) {
    const r = await pedir('/auth/cadastro', { method: 'POST', sessao: null, body: dados({ email: `${prefixo}-${sufixo}@example.test`, senha: senhaInicial }) });
    assert.equal(r.status, 201); ids.push(r.data.id); return r;
  }
  const a = await cadastrar('perfil'); conta = a.data; cookie = a.cookie; email = conta.email;
  const b = await cadastrar('outra'); outra = b.data;
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); }
  await prisma.usuario.deleteMany({ where: { id: { in: ids } } });
  for (const url of fotos) await removerCapa(url);
  await prisma.$disconnect();
});

test('perfil exige autenticação e não expõe hash, sessão ou avaliações inventadas', async () => {
  for (const [path, method] of [['/perfil', 'GET'], ['/perfil', 'PUT'], ['/perfil/senha', 'PUT'], ['/perfil/foto', 'PUT'], ['/perfil/foto', 'DELETE']]) {
    assert.equal((await pedir(path, { method, sessao: null, headers: { 'x-usuario-demo': String(conta.id) } })).status, 401);
  }
  const r = await pedir('/perfil'); assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.data).sort(), ['id', 'nome', 'email', 'telefone', 'fotoUrl', 'createdAt', 'avaliacao', 'denuncias', 'papel'].sort());
  assert.equal(r.data.id, conta.id); assert.equal(r.data.fotoUrl, null);
  assert.deepEqual(r.data.avaliacao, { media: null, quantidade: 0 });
});

test('edição normaliza dados e só atualiza a própria conta com campos permitidos', async () => {
  const antes = await prisma.usuario.findUniqueOrThrow({ where: { id: outra.id } });
  const r = await pedir('/perfil', { method: 'PUT', body: dados({ nome: '  Nome   Atualizado  ', id: outra.id, usuarioId: outra.id, fotoUrl: '/uploads/falso.png', senhaHash: 'falso', avaliacao: { media: 5, quantidade: 20 } }) });
  assert.equal(r.status, 200); assert.equal(r.data.id, conta.id);
  assert.equal(r.data.nome, 'Nome Atualizado'); assert.equal(r.data.telefone, '11900000000');
  assert.equal(r.data.fotoUrl, null); assert.deepEqual(r.data.avaliacao, { media: null, quantidade: 0 });
  assert.deepEqual(await prisma.usuario.findUnique({ where: { id: outra.id } }), antes);
  assert.equal((await pedir('/auth/eu')).data.nome, 'Nome Atualizado');
});

test('dados inválidos e e-mail repetido não alteram o perfil nem encerram a sessão', async () => {
  const antes = await prisma.usuario.findUniqueOrThrow({ where: { id: conta.id } });
  for (const extra of [{ nome: ' ' }, { email: 'invalido' }, { telefone: '123' }]) {
    assert.equal((await pedir('/perfil', { method: 'PUT', body: dados(extra) })).status, 400);
  }
  const duplicado = await pedir('/perfil', { method: 'PUT', body: dados({ email: outra.email.toUpperCase(), senhaAtual: senhaInicial }) });
  assert.equal(duplicado.status, 409);
  assert.deepEqual(await prisma.usuario.findUnique({ where: { id: conta.id } }), antes);
  assert.equal((await pedir('/perfil')).status, 200);
});

test('troca de e-mail exige a senha atual e revoga outras sessões', async () => {
  const emailNovo = `novo-${sufixo}@example.test`;
  assert.equal((await pedir('/perfil', { method: 'PUT', body: dados({ email: emailNovo }) })).status, 400);
  assert.equal((await pedir('/perfil', { method: 'PUT', body: dados({ email: emailNovo, senhaAtual: 'senha errada' }) })).status, 403);
  const outroLogin = await pedir('/auth/login', { method: 'POST', sessao: null, body: { email, senha: senhaInicial } });
  assert.equal(outroLogin.status, 200);
  const anterior = cookie;
  const r = await pedir('/perfil', { method: 'PUT', body: dados({ email: `  ${emailNovo.toUpperCase()}  `, senhaAtual: senhaInicial }) });
  assert.equal(r.status, 200); assert.equal(r.data.email, emailNovo); cookie = r.cookie; assert.ok(cookie);
  assert.equal((await pedir('/perfil', { sessao: anterior })).status, 401);
  assert.equal((await pedir('/perfil', { sessao: outroLogin.cookie })).status, 401);
  assert.equal((await pedir('/auth/login', { method: 'POST', sessao: null, body: { email, senha: senhaInicial } })).status, 401);
  email = emailNovo;
  assert.equal((await pedir('/auth/login', { method: 'POST', sessao: null, body: { email, senha: senhaInicial } })).status, 200);
  assert.equal((await pedir('/perfil')).status, 200);
});

test('alteração de senha valida confirmação, mínimo e máximo sem divulgar o máximo', async () => {
  for (const body of [
    { senhaAtual: senhaInicial, senhaNova: '12345678', confirmacaoSenha: 'diferente' },
    { senhaAtual: senhaInicial, senhaNova: '1234567', confirmacaoSenha: '1234567' },
    { senhaAtual: 'senha errada', senhaNova: '12345678', confirmacaoSenha: '12345678' },
  ]) {
    assert.ok([400, 403].includes((await pedir('/perfil/senha', { method: 'PUT', body })).status));
  }
  const r = await pedir('/perfil/senha', { method: 'PUT', body: { senhaAtual: senhaInicial, senhaNova: 'a'.repeat(101), confirmacaoSenha: 'a'.repeat(101) } });
  assert.equal(r.status, 400); assert.doesNotMatch(r.data.mensagem, /100|máximo|limite/);
});

test('nova senha passa a autenticar, antiga é rejeitada e sessões anteriores são revogadas', async () => {
  const secundario = await pedir('/auth/login', { method: 'POST', sessao: null, body: { email, senha: senhaInicial } });
  const anterior = cookie;
  const r = await pedir('/perfil/senha', { method: 'PUT', body: { senhaAtual: senhaInicial, senhaNova: '1234abcd', confirmacaoSenha: '1234abcd' } });
  assert.equal(r.status, 200); cookie = r.cookie; assert.ok(cookie);
  assert.equal((await pedir('/perfil', { sessao: anterior })).status, 401);
  assert.equal((await pedir('/perfil', { sessao: secundario.cookie })).status, 401);
  assert.equal((await pedir('/auth/login', { method: 'POST', sessao: null, body: { email, senha: senhaInicial } })).status, 401);
  assert.equal((await pedir('/auth/login', { method: 'POST', sessao: null, body: { email, senha: '1234abcd' } })).status, 200);
  assert.equal((await pedir('/perfil')).status, 200);
});

test('foto pode ser enviada, mantida ao editar dados, substituída e removida', async () => {
  const a = await pedir('/perfil/foto', { method: 'PUT', body: foto() });
  assert.equal(a.status, 200); fotos.add(a.data.fotoUrl);
  const imagem = await fetch(`${base}${a.data.fotoUrl}`);
  assert.equal(imagem.status, 200); assert.deepEqual(Buffer.from(await imagem.arrayBuffer()), png);
  assert.equal((await pedir('/auth/eu')).data.fotoUrl, a.data.fotoUrl);
  const dadosSalvos = await pedir('/perfil', { method: 'PUT', body: dados() });
  assert.equal(dadosSalvos.status, 200); assert.equal(dadosSalvos.data.fotoUrl, a.data.fotoUrl);
  const b = await pedir('/perfil/foto', { method: 'PUT', body: foto() });
  assert.equal(b.status, 200); fotos.add(b.data.fotoUrl); assert.notEqual(b.data.fotoUrl, a.data.fotoUrl);
  assert.equal((await fetch(`${base}${a.data.fotoUrl}`)).status, 404);
  const removida = await pedir('/perfil/foto', { method: 'DELETE' });
  assert.equal(removida.status, 200); assert.equal(removida.data.fotoUrl, null);
  assert.equal((await fetch(`${base}${b.data.fotoUrl}`)).status, 404);
  assert.equal((await pedir('/perfil/foto', { method: 'DELETE' })).status, 200);
});

test('foto rejeita arquivo ausente, assinatura inválida, tipo inválido, excesso e múltiplos arquivos', async () => {
  for (const body of [new FormData(), foto(Buffer.from('<svg/>'), 'image/svg+xml'), foto(Buffer.from('falso'), 'image/png'), foto(Buffer.alloc(5 * 1024 * 1024 + 1))]) {
    assert.equal((await pedir('/perfil/foto', { method: 'PUT', body })).status, 400);
  }
  const duas = foto(); duas.append('foto', new Blob([png], { type: 'image/png' }), 'outra.png');
  assert.equal((await pedir('/perfil/foto', { method: 'PUT', body: duas })).status, 400);
  assert.equal((await pedir('/perfil')).data.fotoUrl, null);
  assert.equal((await prisma.usuario.findUnique({ where: { id: outra.id } })).fotoUrl, null);
});

test('trocas simultâneas de foto preservam somente o arquivo final em uso', async () => {
  const resultados = await Promise.all([1, 2].map(() => pedir('/perfil/foto', { method: 'PUT', body: foto() })));
  for (const r of resultados) { assert.equal(r.status, 200); fotos.add(r.data.fotoUrl); }
  const final = (await pedir('/perfil')).data.fotoUrl;
  assert.ok(resultados.some(r => r.data.fotoUrl === final));
  for (const r of resultados) assert.equal((await fetch(`${base}${r.data.fotoUrl}`)).status, r.data.fotoUrl === final ? 200 : 404);
  assert.equal((await pedir('/perfil/foto', { method: 'DELETE' })).status, 200);
});
