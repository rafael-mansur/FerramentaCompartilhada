import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { exigir } from '../utils/validacao.js';

// O segredo é injetado no proxy da Vercel, nunca no JavaScript do navegador.
export function verificarProxy(req, _res, next) {
  if (process.env.NODE_ENV !== 'production' || ['/health', '/health/db'].includes(req.path)) return next();
  const recebido = req.get('x-fc-proxy-secret') || '';
  const configurado = process.env.API_PROXY_SECRET || '';
  const digest = valor => createHash('sha256').update(valor).digest();
  exigir(configurado.length >= 32 && timingSafeEqual(digest(recebido), digest(configurado)),
    'Acesse o sistema pelo endereço oficial.', 403, 'PROXY_NECESSARIO');
  // Vercel sobrescreve esse header com o IP real. Só confiar após autenticar o proxy.
  const ip = req.get('x-vercel-forwarded-for');
  req.ipCliente = isIP(ip || '') ? ip : req.ip;
  next();
}
