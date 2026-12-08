import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { ErroHttp } from '../utils/validacao.js';

const derivar = promisify(scrypt);
const opcoes = { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };
let emExecucao = 0;

async function derivarComLimite(senha, salt) {
  // Cada derivação usa cerca de 128 MB; limita a memória em instâncias pequenas.
  if (process.env.NODE_ENV === 'production' && emExecucao >= 2) {
    throw new ErroHttp(503, 'SERVIDOR_OCUPADO', 'Servidor ocupado. Tente novamente em instantes.');
  }
  emExecucao += 1;
  try { return await derivar(senha, salt, 64, opcoes); }
  finally { emExecucao -= 1; }
}

export async function criarSenhaHash(senha) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derivarComLimite(senha, salt);
  return `scrypt$131072$8$1$${salt}$${hash.toString('hex')}`;
}

export async function conferirSenha(senha, armazenado) {
  const partes = armazenado?.split('$');
  if (!partes || partes.length !== 6 || partes.slice(0, 4).join('$') !== 'scrypt$131072$8$1'
    || !/^[a-f0-9]{32}$/.test(partes[4]) || !/^[a-f0-9]{128}$/.test(partes[5])) return false;
  const hash = await derivarComLimite(senha, partes[4]);
  return timingSafeEqual(hash, Buffer.from(partes[5], 'hex'));
}
