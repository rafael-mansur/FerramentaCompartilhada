import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify(scrypt);
const opcoes = { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };

export async function criarSenhaHash(senha) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derivar(senha, salt, 64, opcoes);
  return `scrypt$131072$8$1$${salt}$${hash.toString('hex')}`;
}

export async function conferirSenha(senha, armazenado) {
  const partes = armazenado?.split('$');
  if (!partes || partes.length !== 6 || partes.slice(0, 4).join('$') !== 'scrypt$131072$8$1'
    || !/^[a-f0-9]{32}$/.test(partes[4]) || !/^[a-f0-9]{128}$/.test(partes[5])) return false;
  const hash = await derivar(senha, partes[4], 64, opcoes);
  return timingSafeEqual(hash, Buffer.from(partes[5], 'hex'));
}
