import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { before, after, test, mock } from 'node:test';
import app from '../src/app.js';
import { getPrisma } from '../src/lib/prisma.js';

// HTTP real e PostgreSQL local; somente as chamadas ao provedor são simuladas.
const prisma = getPrisma(), sufixo = randomUUID();
const objetos = new Map(), contas = [];
const fetchReal = globalThis.fetch;
const origemStorage = 'https://storage-integracao.example.test';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=', 'base64');
let server, base, dono, terceiro, categoria, ferramenta, falhar = false;
const chaves = ['UPLOAD_STORAGE', 'SUPABASE_URL', 'SUPABASE_STORAGE_BUCKET', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEY'];
const anteriores = Object.fromEntries(chaves.map(chave => [chave, process.env[chave]]));
async function pedir(caminho, { method = 'GET', body, conta = dono } = {}) {
  const multipart = body instanceof FormData;
  const r = await fetch(`${base}/api${caminho}`, { method, headers: {
    ...(!multipart ? { 'Content-Type': 'application/json' } : {}), ...(conta ? { Cookie: conta.cookie } : {}),
  }, ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}) });
  return { status: r.status, data: await r.json() };
}
function foto(campo) { const form = new FormData(); form.append(campo, new Blob([png], { type: 'image/png' }), 'imagem.png'); return form; }
function anuncio(url = '/imagens/furadeira.svg') { return { titulo: `Storage ${sufixo}`, descricao: 'Teste de armazenamento externo', categoriaId: String(categoria.id),
  modalidade: 'ALUGUEL', precoDiaria: '15.00', imagemUrl: url, cep: '00000000', logradouro: 'Rua Ficticia', numero: '100', bairro: 'Bairro Teste', cidade: 'Cidade Teste', uf: 'SC' }; }
function multipartAnuncio(url) { const form = foto('capa'); for (const [chave, valor] of Object.entries(anuncio(url))) form.set(chave, valor); return form; }
before(async () => {
  process.env.UPLOAD_STORAGE = 'supabase'; process.env.SUPABASE_URL = origemStorage;
  process.env.SUPABASE_STORAGE_BUCKET = 'imagens'; process.env.SUPABASE_SECRET_KEY = 'sb_secret_ficticia_exclusiva_integracao';
  mock.method(globalThis, 'fetch', async (url, opcoes) => {
    if (!String(url).startsWith(`${origemStorage}/`)) return fetchReal(url, opcoes);
    assert.equal(opcoes.headers.apikey, process.env.SUPABASE_SECRET_KEY);
    assert.equal(opcoes.headers.Authorization, undefined);
    if (falhar) return new Response('falha ficticia', { status: 503 });
    const nome = new URL(url).pathname.split('/').pop();
    if (opcoes.method === 'POST') objetos.set(`${origemStorage}/storage/v1/object/public/imagens/${nome}`, opcoes.body);
    else for (const prefixo of JSON.parse(opcoes.body).prefixes) objetos.delete(`${origemStorage}/storage/v1/object/public/imagens/${prefixo}`);
    return new Response('{}');
  });
  server = app.listen(0, '127.0.0.1'); await once(server, 'listening'); base = `http://127.0.0.1:${server.address().port}`;
  async function cadastrar(prefixo) {
    const response = await fetch(`${base}/api/auth/cadastro`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: prefixo, email: `${prefixo}-${sufixo}@example.test`, telefone: '11900000000', senha: 'Senha de integracao de storage!' }) });
    assert.equal(response.status, 201); const conta = await response.json(); contas.push(conta.id);
    return { ...conta, cookie: response.headers.get('set-cookie').split(';')[0] };
  }
  dono = await cadastrar('StorageDono'); terceiro = await cadastrar('StorageTerceiro');
  categoria = await prisma.categoria.create({ data: { nome: `Storage ${sufixo}` } });
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
  if (ferramenta) await prisma.ferramenta.delete({ where: { id: ferramenta.id } });
  if (categoria) await prisma.categoria.delete({ where: { id: categoria.id } });
  await prisma.usuario.deleteMany({ where: { id: { in: contas } } }); await prisma.$disconnect();
  mock.restoreAll();
  for (const chave of chaves) { if (anteriores[chave] === undefined) delete process.env[chave]; else process.env[chave] = anteriores[chave]; }
});

test('capa remota permanece ao editar, é substituída com limpeza e não pode ser alterada por terceiro', async () => {
  const criado = await pedir('/ferramentas', { method: 'POST', body: multipartAnuncio() });
  assert.equal(criado.status, 201); ferramenta = criado.data;
  const primeira = ferramenta.imagemUrl; assert.deepEqual(objetos.get(primeira), png);
  assert.equal((await pedir(`/ferramentas/${ferramenta.id}`, { method: 'PUT', body: anuncio(primeira) })).data.imagemUrl, primeira);
  const negado = await pedir(`/ferramentas/${ferramenta.id}`, { method: 'PUT', body: multipartAnuncio(primeira), conta: terceiro });
  assert.equal(negado.status, 403); assert.equal(objetos.size, 1);
  const trocada = await pedir(`/ferramentas/${ferramenta.id}`, { method: 'PUT', body: multipartAnuncio(primeira) });
  assert.equal(trocada.status, 200); assert.notEqual(trocada.data.imagemUrl, primeira);
  assert.equal(objetos.has(primeira), false); assert.equal(objetos.size, 1);
  falhar = true;
  try { assert.equal((await pedir(`/ferramentas/${ferramenta.id}`, { method: 'PUT', body: multipartAnuncio(trocada.data.imagemUrl) })).status, 503); }
  finally { falhar = false; }
  assert.equal((await prisma.ferramenta.findUniqueOrThrow({ where: { id: ferramenta.id } })).imagemUrl, trocada.data.imagemUrl);
  assert.equal((await pedir(`/ferramentas/${ferramenta.id}`, { method: 'PUT', body: anuncio() })).status, 200);
  assert.equal(objetos.size, 0);
});

test('foto remota é substituída/removida; falha do provedor preserva a foto anterior no banco', async () => {
  const criada = await pedir('/perfil/foto', { method: 'PUT', body: foto('foto') });
  assert.equal(criada.status, 200); assert.deepEqual(objetos.get(criada.data.fotoUrl), png);
  const trocada = await pedir('/perfil/foto', { method: 'PUT', body: foto('foto') });
  assert.equal(trocada.status, 200); assert.equal(objetos.has(criada.data.fotoUrl), false);
  falhar = true;
  try { assert.equal((await pedir('/perfil/foto', { method: 'PUT', body: foto('foto') })).status, 503); }
  finally { falhar = false; }
  assert.equal((await prisma.usuario.findUniqueOrThrow({ where: { id: dono.id } })).fotoUrl, trocada.data.fotoUrl);
  assert.equal((await pedir('/perfil/foto', { method: 'DELETE' })).status, 200); assert.equal(objetos.size, 0);
});

test('as dez tabelas da aplicação têm RLS e a API usa o proprietário das tabelas', async () => {
  const tabelas = ['Usuario', 'Sessao', 'Categoria', 'Ferramenta', 'Reserva', 'AvaliacaoUsuario', 'AvaliacaoAnuncio', 'DenunciaUsuario', 'AcaoModeracao', 'Notificacao'];
  const registros = await prisma.$queryRaw`SELECT c.relname, c.relrowsecurity, pg_get_userbyid(c.relowner) = current_user AS proprietario
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relkind = 'r'`;
  for (const tabela of tabelas) {
    const linha = registros.find(r => r.relname === tabela); assert.equal(linha?.relrowsecurity, true, tabela);
    assert.equal(linha.proprietario, true, tabela);
  }
});
