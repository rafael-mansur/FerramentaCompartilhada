import { createHash, randomBytes } from 'node:crypto';
import { getPrisma } from '../lib/prisma.js';
import { exigir } from '../utils/validacao.js';
import { exigirContaAtiva } from '../utils/status-conta.js';
import { configuracaoHttp } from '../lib/ambiente.js';

export const nomeCookie = 'fc_sessao';
export const duracaoSessao = 8 * 60 * 60 * 1000;
export const usuarioSeguro = { id: true, nome: true, email: true, telefone: true, fotoUrl: true, papel: true };
const opcoesCookie = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' });
export const hashToken = (token) => createHash('sha256').update(token).digest('hex');

function tokenCookie(req) {
  const valor = (req.get('cookie') || '').split(';').map((p) => p.trim()).find((p) => p.startsWith(`${nomeCookie}=`))?.slice(nomeCookie.length + 1);
  return /^[a-f0-9]{64}$/.test(valor || '') ? valor : null;
}

export async function encerrarSessao(req, res) {
  const token = tokenCookie(req);
  if (token) await getPrisma().sessao.deleteMany({ where: { tokenHash: hashToken(token) } });
  res.clearCookie(nomeCookie, opcoesCookie());
}

export async function iniciarSessao(req, res, usuarioId, db = getPrisma()) {
  const token = randomBytes(32).toString('hex');
  const agora = new Date();
  const anterior = tokenCookie(req);
  await db.sessao.deleteMany({ where: { OR: [
    { expiraEm: { lte: agora } }, ...(anterior ? [{ tokenHash: hashToken(anterior) }] : []),
  ] } });
  await db.sessao.create({ data: { tokenHash: hashToken(token), usuarioId, expiraEm: new Date(agora.valueOf() + duracaoSessao) } });
  res.cookie(nomeCookie, token, { ...opcoesCookie(), maxAge: duracaoSessao });
}

export async function exigirAutenticacao(req, res, next) {
  const token = tokenCookie(req);
  const sessao = token && await getPrisma().sessao.findUnique({ where: { tokenHash: hashToken(token) }, include: { usuario: { select: { ...usuarioSeguro, statusConta: true, suspensoAte: true, motivoSuspensao: true } } } });
  if (!sessao || sessao.expiraEm <= new Date()) {
    if (sessao) await getPrisma().sessao.deleteMany({ where: { tokenHash: sessao.tokenHash } });
    res.clearCookie(nomeCookie, opcoesCookie());
    exigir(false, 'Entre na sua conta para continuar.', 401, 'NAO_AUTENTICADO');
  }
  exigirContaAtiva(sessao.usuario);
  req.usuario = Object.fromEntries(Object.keys(usuarioSeguro).map(chave => [chave, sessao.usuario[chave]]));
  res.set('Cache-Control', 'no-store');
  next();
}

export function exigirAdministrador(req, _res, next) {
  exigir(req.usuario.papel === 'ADMIN', 'Acesso exclusivo da administração.', 403, 'ADMIN_NECESSARIO');
  next();
}

// Na nuvem o Host pode ser do Render; a origem pública é explícita e exata.
export function verificarOrigem(req, _res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origem = req.get('origin');
    const permitida = configuracaoHttp().origem || `${req.protocol}://${req.get('host')}`;
    exigir(!origem || origem === permitida, 'Origem da solicitação não permitida.', 403, 'ORIGEM_INVALIDA');
    exigir(req.get('sec-fetch-site') !== 'cross-site', 'Origem da solicitação não permitida.', 403, 'ORIGEM_INVALIDA');
  }
  next();
}

const tentativas = new Map();
export function limitarAcesso(req, res, next) {
  const agora = Date.now();
  for (const [chave, valor] of tentativas) if (valor.ate <= agora) tentativas.delete(chave);
  const chave = req.ipCliente || req.ip;
  const registro = tentativas.get(chave) || { quantidade: 0, ate: agora + 15 * 60 * 1000 };
  // O limite é local ao processo e compartilhado por login e cadastro.
  if (registro.quantidade >= 30 || (!tentativas.has(chave) && tentativas.size >= 10000)) {
    res.set('Retry-After', String(Math.max(1, Math.ceil((registro.ate - agora) / 1000))));
    return res.status(429).json({ erro: 'MUITAS_TENTATIVAS', mensagem: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' });
  }
  registro.quantidade += 1;
  tentativas.set(chave, registro);
  next();
}
