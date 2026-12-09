import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { configuracaoBanco, configuracaoHttp, configuracaoStorage, validarProducao } from '../src/lib/ambiente.js';
import { salvarImagem, removerImagem, pastaUploads } from '../src/lib/armazenamento.js';
import { iniciarSessao } from '../src/middlewares/autenticacao.js';
import { criarSenhaHash, conferirSenha } from '../src/lib/senhas.js';
import { verificarProxy } from '../src/middlewares/proxy.js';

const envNuvem = {
  NODE_ENV: 'production', APP_ORIGIN: 'https://app.example.test', TRUST_PROXY_HOPS: '1',
  API_PROXY_SECRET: 'segredo-ficticio-exclusivo-do-teste-de-proxy',
  DATABASE_URL: 'postgresql://usuario:senha-ficticia@db.example.test:5432/postgres?sslmode=require',
  UPLOAD_STORAGE: 'supabase', SUPABASE_URL: 'https://storage.example.test', SUPABASE_STORAGE_BUCKET: 'imagens',
  SUPABASE_SERVICE_ROLE_KEY: 'credencial-ficticia-exclusiva-de-teste', ADMIN_EMAIL: 'admin@example.test', ADMIN_PASSWORD: 'Senha ficticia da nuvem!',
};

function ambiente(t, valores) {
  for (const [chave, valor] of Object.entries(valores)) {
    const anterior = process.env[chave]; process.env[chave] = valor;
    t.after(() => { if (anterior === undefined) delete process.env[chave]; else process.env[chave] = anterior; });
  }
}

test('configuração de produção exige domínio exato, storage persistente e credenciais separadas', () => {
  assert.doesNotThrow(() => validarProducao(envNuvem));
  assert.deepEqual(configuracaoHttp({}), { producao: false, origem: null, proxy: 0 });
  for (const extra of [{ APP_ORIGIN: '' }, { APP_ORIGIN: 'http://app.example.test' }, { APP_ORIGIN: 'https://app.example.test/caminho' },
    { APP_ORIGIN: 'https://usuario:senha@app.example.test' }, { TRUST_PROXY_HOPS: 'true' }, { UPLOAD_STORAGE: 'local' },
    { SUPABASE_SERVICE_ROLE_KEY: '' }, { SUPABASE_STORAGE_BUCKET: '../outro' }, { ADMIN_PASSWORD: 'curta' }, { API_PROXY_SECRET: '' }]) {
    assert.throws(() => validarProducao({ ...envNuvem, ...extra }));
  }
});

test('banco local mantém conexão atual; produção verifica TLS inclusive se URL pedir no-verify', () => {
  const local = configuracaoBanco({ DATABASE_URL: envNuvem.DATABASE_URL });
  assert.equal(local.connectionString, envNuvem.DATABASE_URL); assert.equal(local.ssl, undefined);
  const producao = configuracaoBanco({ ...envNuvem, DATABASE_URL: `${envNuvem.DATABASE_URL}&sslrootcert=nao-usar`, DATABASE_SSL_CA: 'linha1\\nlinha2' });
  assert.equal(producao.ssl.rejectUnauthorized, true); assert.equal(producao.ssl.ca, 'linha1\nlinha2');
  assert.equal(new URL(producao.connectionString).searchParams.has('sslmode'), false);
  assert.equal(new URL(producao.connectionString).searchParams.has('sslrootcert'), false);
  assert.equal(producao.max, 5);
});

test('cookie de produção continua HttpOnly/Strict e recebe Secure sem Domain', async (t) => {
  ambiente(t, { NODE_ENV: 'production' });
  let recebido;
  const db = { sessao: { deleteMany: async () => {}, create: async () => {} } };
  await iniciarSessao({ get: () => '' }, { cookie: (...args) => { recebido = args; } }, 1, db);
  assert.equal(recebido[0], 'fc_sessao'); assert.equal(recebido[2].secure, true);
  assert.equal(recebido[2].httpOnly, true); assert.equal(recebido[2].sameSite, 'strict');
  assert.equal(recebido[2].domain, undefined);
});

test('proxy aceita origem pública configurada e rejeita outro domínio/headers forjados sem acessar banco', async (t) => {
  ambiente(t, envNuvem);
  const { default: app } = await import('../src/app.js');
  const server = app.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const [origem, extra, status] of [
    [envNuvem.APP_ORIGIN, {}, 200],
    ['https://outro.example.test', { 'X-Forwarded-Host': 'outro.example.test', 'X-Forwarded-Proto': 'https' }, 403],
    ['https://app.example.test.atacante.test', {}, 403],
    [envNuvem.APP_ORIGIN, { 'Sec-Fetch-Site': 'cross-site' }, 403],
  ]) {
    const r = await fetch(`${base}/api/auth/logout`, { method: 'POST', headers: { Origin: origem, 'x-fc-proxy-secret': envNuvem.API_PROXY_SECRET, ...extra } });
    assert.equal(r.status, status); assert.equal(r.headers.get('cache-control'), 'no-store');
  }
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200); assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  const direto = await fetch(`${base}/api/auth/logout`, { method: 'POST', headers: { Origin: envNuvem.APP_ORIGIN, 'x-vercel-forwarded-for': '203.0.113.1' } });
  assert.equal(direto.status, 403); assert.equal((await direto.json()).erro, 'PROXY_NECESSARIO');
});

test('storage envia bytes ao bucket privado de escrita e só remove URL do próprio bucket', async (t) => {
  ambiente(t, envNuvem);
  const chamadas = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => { chamadas.push({ url, options }); return new Response('{}'); });
  const nome = `${randomUUID()}.png`, bytes = Buffer.from('bytes de teste');
  const url = await salvarImagem(nome, bytes, 'image/png');
  assert.equal(url, `${envNuvem.SUPABASE_URL}/storage/v1/object/public/imagens/${nome}`);
  assert.equal(chamadas[0].options.method, 'POST'); assert.equal(chamadas[0].options.body, bytes);
  assert.equal(chamadas[0].options.headers.apikey, envNuvem.SUPABASE_SERVICE_ROLE_KEY);
  assert.equal(chamadas[0].options.redirect, 'error');
  for (const outra of [url.replace('storage.example.test', 'outro.example.test'), url.replace('/imagens/', '/outro/'), `${url}?x=1`, `${url}/../arquivo`]) await removerImagem(outra);
  assert.equal(chamadas.length, 1);
  await removerImagem(url); assert.equal(chamadas.length, 2);
  assert.equal(chamadas[1].options.method, 'DELETE');
  assert.deepEqual(JSON.parse(chamadas[1].options.body), { prefixes: [nome] });
});

test('falha do storage é 503 sem credencial ou detalhes do provedor; não cria fallback efêmero', async (t) => {
  ambiente(t, envNuvem);
  t.mock.method(globalThis, 'fetch', async () => new Response(envNuvem.SUPABASE_SERVICE_ROLE_KEY, { status: 403 }));
  const nome = `${randomUUID()}.png`;
  await assert.rejects(salvarImagem(nome, Buffer.from('teste'), 'image/png'), erro => {
    assert.equal(erro.status, 503); assert.equal(erro.erro, 'ARMAZENAMENTO_INDISPONIVEL');
    assert.ok(!erro.message.includes(envNuvem.SUPABASE_SERVICE_ROLE_KEY)); return true;
  });
  await assert.rejects(readFile(`${pastaUploads}/${nome}`), { code: 'ENOENT' });
});

test('chave atual sb_secret tem prioridade e é enviada só em apikey, preservando suporte legado', async (t) => {
  const chave = 'sb_secret_ficticia_exclusiva_teste';
  ambiente(t, { ...envNuvem, SUPABASE_SECRET_KEY: chave });
  const chamadas = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => { chamadas.push(options); return new Response('{}'); });
  const url = await salvarImagem(`${randomUUID()}.png`, Buffer.from('teste'), 'image/png');
  await removerImagem(url);
  assert.equal(configuracaoStorage().chave, chave);
  assert.equal(chamadas.length, 2);
  for (const chamada of chamadas) {
    assert.equal(chamada.headers.apikey, chave); assert.equal(chamada.headers.Authorization, undefined);
  }
  assert.equal(chamadas[0].headers['cache-control'], 'max-age=3600');
  assert.equal(configuracaoStorage(envNuvem).chave, envNuvem.SUPABASE_SERVICE_ROLE_KEY);
});

test('Vercel encaminha API/uploads ao backend HTTPS e falha sem BACKEND_URL', () => {
  const caminho = new URL('../../frontend/vercel.ts', import.meta.url).href;
  const script = `const { config } = await import(${JSON.stringify(caminho)}); console.log(JSON.stringify(config));`;
  const resultado = spawnSync(process.execPath, ['--input-type=module', '-e', script], { env: { ...process.env, BACKEND_URL: 'https://api.example.test', API_PROXY_SECRET: envNuvem.API_PROXY_SECRET }, encoding: 'utf8' });
  assert.equal(resultado.status, 0, resultado.stderr);
  const config = JSON.parse(resultado.stdout);
  assert.deepEqual(config.routes.filter(r => r.dest).map(r => r.dest), ['https://api.example.test/api/$1', 'https://api.example.test/uploads/$1']);
  assert.equal(config.framework, 'vite');
  const proxy = config.routes.find(r => r.src === '/api/(.*)');
  assert.deepEqual(proxy.transforms, [{ type: 'request.headers', op: 'set', target: { key: 'x-fc-proxy-secret' }, args: '$API_PROXY_SECRET', env: ['API_PROXY_SECRET'] }]);
  assert.equal(resultado.stdout.includes(envNuvem.API_PROXY_SECRET), false);
  for (const valor of ['', 'http://api.example.test', 'https://api.example.test/api']) {
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], { env: { ...process.env, BACKEND_URL: valor }, encoding: 'utf8' });
    assert.notEqual(r.status, 0); assert.match(r.stderr, /BACKEND_URL/);
  }
});

test('IP encaminhado só é usado após autenticação do proxy, sem confiar em header solto', (t) => {
  ambiente(t, envNuvem);
  const headers = { 'x-fc-proxy-secret': envNuvem.API_PROXY_SECRET, 'x-vercel-forwarded-for': '203.0.113.1' };
  const req = { path: '/auth/login', ip: '127.0.0.1', get: nome => headers[nome] };
  let chamadas = 0;
  verificarProxy(req, {}, () => { chamadas++; }); assert.equal(req.ipCliente, '203.0.113.1');
  headers['x-vercel-forwarded-for'] = '203.0.113.1, 10.0.0.1';
  verificarProxy(req, {}, () => { chamadas++; }); assert.equal(req.ipCliente, '127.0.0.1');
  headers['x-fc-proxy-secret'] = 'forjado';
  assert.throws(() => verificarProxy(req, {}, () => { chamadas++; }), { status: 403 });
  assert.equal(chamadas, 2);
});

test('produção limita derivações de senha simultâneas sem alterar o hash ou as credenciais', async (t) => {
  ambiente(t, { NODE_ENV: 'production' });
  const senha = 'Senha ficticia para limitar memoria';
  const pendentes = [criarSenhaHash(senha), criarSenhaHash(senha)];
  await assert.rejects(criarSenhaHash(senha), { status: 503, erro: 'SERVIDOR_OCUPADO' });
  const hashes = await Promise.all(pendentes);
  assert.notEqual(hashes[0], hashes[1]); assert.equal(await conferirSenha(senha, hashes[0]), true);
  assert.equal(await conferirSenha('incorreta', hashes[0]), false);
});
