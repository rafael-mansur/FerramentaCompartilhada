import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { once } from 'node:events';
import app from '../src/app.js';
import { getPrisma } from '../src/lib/prisma.js';
import { hashToken } from '../src/middlewares/autenticacao.js';

const prisma = getPrisma();
const sufixo = randomUUID();
const dados = { nome: 'Pessoa Teste', email: `auth-${sufixo}@example.test`, telefone: '(11) 90000-0000', senha: 'Uma senha de teste 2026!' };
let server, base, cookie, usuario;
async function pedir(path, { method = 'GET', body, sessao, headers } = {}) {
  const response = await fetch(`${base}/api${path}`, { method,
    headers: { 'Content-Type': 'application/json', ...(sessao ? { Cookie: sessao } : {}), ...headers },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, data: await response.json(), headers: response.headers };
}
const cookieDe = (r) => r.headers.get('set-cookie')?.split(';')[0];
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); }
  await prisma.usuario.deleteMany({ where: { email: { endsWith: `${sufixo}@example.test` } } });
  await prisma.$disconnect();
});

test('cadastro cria conta completa, hash e sessão sem expor segredos', async () => {
  const r = await pedir('/auth/cadastro', { method: 'POST', body: { ...dados, email: `  ${dados.email.toUpperCase()}  `, papel: 'ADMIN' } });
  assert.equal(r.status, 201); usuario = r.data; cookie = cookieDe(r);
  assert.equal(usuario.email, dados.email); assert.equal(usuario.telefone, '11900000000');
  assert.equal(usuario.papel, 'USUARIO');
  assert.deepEqual(Object.keys(usuario).sort(), ['id', 'nome', 'email', 'telefone', 'fotoUrl', 'papel'].sort());
  assert.match(r.headers.get('set-cookie'), /HttpOnly/i);
  assert.match(r.headers.get('set-cookie'), /SameSite=Strict/i);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  const salvo = await prisma.usuario.findUniqueOrThrow({ where: { id: usuario.id } });
  assert.notEqual(salvo.senhaHash, dados.senha); assert.match(salvo.senhaHash, /^scrypt\$/);
  const token = cookie.split('=')[1];
  const sessao = await prisma.sessao.findUniqueOrThrow({ where: { tokenHash: hashToken(token) } });
  assert.notEqual(sessao.tokenHash, token);
  assert.equal((await pedir('/auth/eu', { sessao: cookie })).data.id, usuario.id);
  assert.equal((await pedir('/ferramentas', { sessao: cookie })).status, 200);
});

test('cadastro valida campos e rejeita e-mail repetido sem diferenciar caixa', async () => {
  for (const extras of [{ nome: '' }, { email: 'invalido' }, { telefone: '123' }, { telefone: 'telefone11900000000' }, { senha: '1234567' }, { senha: 'a'.repeat(101) }]) {
    assert.equal((await pedir('/auth/cadastro', { method: 'POST', body: { ...dados, ...extras } })).status, 400);
  }
  assert.equal((await pedir('/auth/cadastro', { method: 'POST', body: dados })).status, 409);
  assert.equal(await prisma.usuario.count({ where: { email: dados.email } }), 1);
});

test('login rejeita senha errada, conta desconhecida e conta antiga sem senha', async () => {
  const legado = await prisma.usuario.create({ data: { nome: 'Conta antiga', email: `legado-${sufixo}@example.test` } });
  for (const body of [{ email: dados.email, senha: 'Senha incorreta 2026!' }, { email: `ausente-${sufixo}@example.test`, senha: dados.senha }, { email: legado.email, senha: dados.senha }]) {
    const r = await pedir('/auth/login', { method: 'POST', body });
    assert.equal(r.status, 401); assert.equal(r.data.mensagem, 'E-mail ou senha incorretos.');
    assert.equal(r.headers.get('set-cookie'), null);
  }
});

test('login troca a sessão e o antigo header demo não altera a identidade', async () => {
  const r = await pedir('/auth/login', { method: 'POST', sessao: cookie, body: { email: dados.email.toUpperCase(), senha: dados.senha } });
  assert.equal(r.status, 200); assert.notEqual(cookieDe(r), cookie);
  assert.equal((await pedir('/auth/eu', { sessao: cookie })).status, 401);
  cookie = cookieDe(r);
  const eu = await pedir('/auth/eu', { sessao: cookie, headers: { 'x-usuario-demo': '1' } });
  assert.equal(eu.data.id, usuario.id);
  assert.equal((await pedir('/usuarios-demo', { sessao: cookie })).status, 404);
});

test('catálogo, anúncios e reservas exigem sessão real, inclusive com header antigo', async () => {
  for (const path of ['/categorias', '/ferramentas', '/ferramentas/minhas', '/reservas/minhas', '/reservas/recebidas']) {
    assert.equal((await pedir(path, { headers: { 'x-usuario-demo': String(usuario.id) } })).status, 401);
  }
  assert.equal((await pedir('/ferramentas', { method: 'POST', body: {}, headers: { 'x-usuario-demo': String(usuario.id) } })).status, 401);
  assert.equal((await pedir('/auth/eu', { sessao: 'fc_sessao=invalido' })).status, 401);
});

test('origem de outro site é rejeitada em login, cadastro, logout e anúncios', async () => {
  for (const path of ['/auth/login', '/auth/cadastro', '/auth/logout', '/ferramentas']) {
    assert.equal((await pedir(path, { method: 'POST', sessao: cookie, body: dados, headers: { Origin: 'https://outro-site.example' } })).status, 403);
  }
  assert.equal((await pedir('/auth/logout', { method: 'POST', sessao: cookie, headers: { 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
  assert.equal((await pedir('/auth/eu', { sessao: cookie })).status, 200);
});

test('logout revoga a sessão no banco e impede reutilizar o cookie', async () => {
  const r = await pedir('/auth/logout', { method: 'POST', sessao: cookie, headers: { Origin: base } });
  assert.equal(r.status, 200); assert.match(r.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/i);
  assert.equal((await pedir('/auth/eu', { sessao: cookie })).status, 401);
});

test('sessão expirada é rejeitada e removida', async () => {
  const r = await pedir('/auth/login', { method: 'POST', body: { email: dados.email, senha: dados.senha } });
  const atual = cookieDe(r); assert.ok(atual);
  const tokenHash = hashToken(atual.split('=')[1]);
  await prisma.sessao.update({ where: { tokenHash }, data: { expiraEm: new Date(Date.now() - 1000) } });
  assert.equal((await pedir('/auth/eu', { sessao: atual })).status, 401);
  assert.equal(await prisma.sessao.findUnique({ where: { tokenHash } }), null);
});

test('cadastro aceita os extremos de 8 e 100 caracteres e não divulga o máximo', async () => {
  for (const senha of ['12345678', 'a'.repeat(100)]) {
    const email = `limite-${senha.length}-${sufixo}@example.test`;
    const r = await pedir('/auth/cadastro', { method: 'POST', body: { ...dados, email, senha } });
    assert.equal(r.status, 201);
    assert.equal((await pedir('/auth/login', { method: 'POST', body: { email, senha } })).status, 200);
  }
  const curta = await pedir('/auth/cadastro', { method: 'POST', body: { ...dados, senha: '1234567' } });
  assert.equal(curta.status, 400); assert.match(curta.data.mensagem, /mínimo 8 caracteres/);
  const longa = await pedir('/auth/cadastro', { method: 'POST', body: { ...dados, senha: 'a'.repeat(101) } });
  assert.equal(longa.status, 400); assert.doesNotMatch(longa.data.mensagem, /100|limite|máximo/i);
});

test('limite de tentativas de autenticação retorna 429', async () => {
  let r;
  for (let i = 0; i < 31; i++) r = await pedir('/auth/login', { method: 'POST', body: {} });
  assert.equal(r.status, 429); assert.ok(Number(r.headers.get('retry-after')) > 0);
});
