import express from 'express';
import { getPrisma } from './lib/prisma.js';
import marketplace from './routes/marketplace.js';
import autenticacao from './routes/autenticacao.js';
import perfil from './routes/perfil.js';
import reputacao from './routes/reputacao.js';
import administracao from './routes/administracao.js';
import notificacoes from './routes/notificacoes.js';
import { verificarOrigem } from './middlewares/autenticacao.js';
import { pastaUploads } from './middlewares/capa.js';
import { configuracaoHttp, configuracaoStorage } from './lib/ambiente.js';
import { verificarProxy } from './middlewares/proxy.js';

const app = express();
const ambiente = configuracaoHttp();
configuracaoStorage();

app.disable('x-powered-by');
app.set('trust proxy', ambiente.proxy);
app.use((_req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
  next();
});
app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.json({ limit: '32kb' }));
app.use('/api', verificarProxy);
app.use('/api', verificarOrigem);
app.use('/uploads', express.static(pastaUploads));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', servico: 'FerramentaCompartilhada API' });
});

app.get('/api/health/db', async (_req, res) => {
  try {
    await getPrisma().$queryRaw`SELECT 1`;
    res.json({ status: 'ok', banco: 'PostgreSQL' });
  } catch {
    res.status(503).json({
      erro: 'BANCO_INDISPONIVEL',
      mensagem: 'Não foi possível acessar o banco de dados.',
    });
  }
});

app.use('/api/auth', autenticacao);
app.use('/api/perfil', perfil);
app.use('/api/admin', administracao);
app.use('/api/notificacoes', notificacoes);
app.use('/api', reputacao);
app.use('/api', marketplace);

app.use((_req, res) => {
  res.status(404).json({
    erro: 'ROTA_NAO_ENCONTRADA',
    mensagem: 'A rota solicitada não existe.',
  });
});

app.use((err, req, res, _next) => {
  if (err.name === 'MulterError') {
    if (req.path.startsWith('/api/perfil/foto')) {
      const mensagem = err.code === 'LIMIT_FILE_SIZE' ? 'A foto deve ter no máximo 5 MB.'
        : err.code === 'TIPO_IMAGEM_INVALIDO' ? 'Envie uma foto JPG, PNG ou WebP.' : 'Envie somente uma imagem no campo foto.';
      return res.status(400).json({ erro: 'FOTO_INVALIDA', mensagem });
    }
    const mensagem = err.code === 'LIMIT_FILE_SIZE' ? 'A capa deve ter no máximo 5 MB.'
      : err.code === 'TIPO_IMAGEM_INVALIDO' ? 'Envie uma capa JPG, PNG ou WebP.' : 'Envie somente uma imagem de capa no campo capa.';
    return res.status(400).json({ erro: 'CAPA_INVALIDA', mensagem });
  }
  if (err.status && err.erro) return res.status(err.status).json({ erro: err.erro, mensagem: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON_INVALIDO', mensagem: 'Envie um JSON válido.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ erro: 'DADOS_EXCESSIVOS', mensagem: 'Os dados enviados excedem o tamanho permitido.' });
  console.error('Falha na API:', err.code || err.name);
  res.status(500).json({ erro: 'ERRO_INTERNO', mensagem: 'Não foi possível concluir a operação. Confira o servidor e o banco.' });
});

export default app;
