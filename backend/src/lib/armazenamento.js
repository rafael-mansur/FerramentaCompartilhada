import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { configuracaoStorage } from './ambiente.js';
import { ErroHttp } from '../utils/validacao.js';

export const pastaUploads = fileURLToPath(new URL('../../uploads/', import.meta.url));
const nomeSeguro = /^[a-f0-9-]{36}\.(png|jpg|webp)$/;

async function solicitarStorage(config, caminho, opcoes) {
  try {
    const resposta = await fetch(`${config.origem}/storage/v1/${caminho}`, {
      ...opcoes, redirect: 'error', signal: AbortSignal.timeout(5000),
      // sb_secret não é JWT: o gateway espera essa chave somente em apikey.
      headers: { apikey: config.chave, ...(!config.chave.startsWith('sb_secret_') ? { Authorization: `Bearer ${config.chave}` } : {}), ...opcoes.headers },
    });
    // Libera a conexão sem propagar mensagens ou credenciais do provedor.
    await resposta.arrayBuffer();
    if (!resposta.ok) throw new Error('STORAGE_INDISPONIVEL');
  } catch {
    throw new ErroHttp(503, 'ARMAZENAMENTO_INDISPONIVEL', 'Não foi possível salvar a imagem. Tente novamente em instantes.');
  }
}

export async function salvarImagem(nome, buffer, tipo) {
  if (!nomeSeguro.test(nome)) throw new Error('Nome de imagem inválido.');
  const config = configuracaoStorage();
  if (config.provedor === 'supabase') {
    await solicitarStorage(config, `object/${config.bucket}/${nome}`, {
      method: 'POST', body: buffer, headers: { 'Content-Type': tipo, 'x-upsert': 'false', 'cache-control': 'max-age=3600' },
    });
    return `${config.origem}/storage/v1/object/public/${config.bucket}/${nome}`;
  }
  await mkdir(pastaUploads, { recursive: true });
  await writeFile(new URL(`../../uploads/${nome}`, import.meta.url), buffer);
  return `/uploads/${nome}`;
}

export async function removerImagem(url) {
  const local = /^\/uploads\/([a-f0-9-]{36}\.(?:png|jpg|webp))$/.exec(url || '');
  try {
    if (local) {
      await unlink(new URL(`../../uploads/${local[1]}`, import.meta.url));
      return;
    }
    // Não envia credenciais nem apaga objetos fora do projeto/bucket configurado.
    if (!url?.startsWith('https://')) return;
    const config = configuracaoStorage();
    if (config.provedor !== 'supabase') return;
    const prefixo = `${config.origem}/storage/v1/object/public/${config.bucket}/`;
    const nome = url.startsWith(prefixo) ? url.slice(prefixo.length) : '';
    if (!nomeSeguro.test(nome)) return;
    await solicitarStorage(config, `object/${config.bucket}`, {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [nome] }),
    });
  } catch (erro) {
    if (erro.code !== 'ENOENT') console.error('Não foi possível remover uma imagem sem uso.');
  }
}
