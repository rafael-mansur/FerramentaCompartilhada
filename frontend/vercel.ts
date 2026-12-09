// Root Directory da Vercel: frontend. BACKEND_URL é a origem HTTPS do Render.
const valor = process.env.BACKEND_URL;
let backend: URL;
try { backend = new URL(valor || ''); } catch { throw new Error('Configure BACKEND_URL com a origem HTTPS da API no Render.'); }
if (backend.protocol !== 'https:' || backend.username || backend.password
  || backend.pathname !== '/' || backend.search || backend.hash) {
  throw new Error('BACKEND_URL deve conter somente a origem HTTPS, sem /api ou credenciais.');
}
const segredo = process.env.API_PROXY_SECRET || '';
if (segredo.length < 32) throw new Error('Configure API_PROXY_SECRET com ao menos 32 caracteres, igual ao Render.');

export const config = {
  framework: 'vite',
  installCommand: 'npm ci',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  // Formato de rotas da Vercel: o transform injeta o segredo apenas no upstream.
  routes: [
    { src: '/(.*)', headers: { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' }, continue: true },
    {
      src: '/api/(.*)', dest: `${backend.origin}/api/$1`,
      headers: { 'Cache-Control': 'no-store', 'x-vercel-enable-rewrite-caching': '0' },
      // Referência resolvida pela Vercel; não serializar o valor do segredo no config.
      transforms: [{ type: 'request.headers', op: 'set', target: { key: 'x-fc-proxy-secret' }, args: '$API_PROXY_SECRET', env: ['API_PROXY_SECRET'] }],
    },
    { src: '/uploads/(.*)', dest: `${backend.origin}/uploads/$1` },
    { handle: 'filesystem' },
  ],
};
