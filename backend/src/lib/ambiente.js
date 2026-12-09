// Configuração de implantação; não altera o .env local nem imprime credenciais.
export function origemPublica(valor, nome, producao = false) {
  let url;
  try { url = new URL(valor); } catch { throw new Error(`${nome} deve ser uma origem HTTP(S) válida.`); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password
    || url.pathname !== '/' || url.search || url.hash || (producao && url.protocol !== 'https:')) {
    throw new Error(`${nome} deve conter somente protocolo e domínio${producao ? ' HTTPS' : ''}.`);
  }
  return url.origin;
}

export function configuracaoHttp(env = process.env) {
  const producao = env.NODE_ENV === 'production';
  const origem = env.APP_ORIGIN ? origemPublica(env.APP_ORIGIN, 'APP_ORIGIN', producao) : null;
  if (producao && !origem) throw new Error('APP_ORIGIN é obrigatória em produção.');
  if (producao && (env.API_PROXY_SECRET?.length || 0) < 32) throw new Error('API_PROXY_SECRET deve ter ao menos 32 caracteres em produção.');
  const proxy = Number(env.TRUST_PROXY_HOPS || 0);
  if (!Number.isInteger(proxy) || proxy < 0 || proxy > 5) throw new Error('TRUST_PROXY_HOPS deve ser um inteiro entre 0 e 5.');
  return { producao, origem, proxy };
}

export function configuracaoBanco(env = process.env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL não configurada no backend.');
  const url = new URL(env.DATABASE_URL);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('DATABASE_URL deve usar PostgreSQL.');
  const config = { connectionString: env.DATABASE_URL, connectionTimeoutMillis: 10000, max: 5 };
  if (env.NODE_ENV === 'production') {
    // Verifica certificado/hostname; não usar rejectUnauthorized:false.
    for (const chave of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert']) url.searchParams.delete(chave);
    config.connectionString = url.toString();
    config.ssl = { rejectUnauthorized: true, ...(env.DATABASE_SSL_CA ? { ca: env.DATABASE_SSL_CA.replace(/\\n/g, '\n') } : {}) };
  }
  return config;
}

export function configuracaoStorage(env = process.env) {
  const provedor = env.UPLOAD_STORAGE || 'local';
  if (!['local', 'supabase'].includes(provedor)) throw new Error('UPLOAD_STORAGE deve ser local ou supabase.');
  if (env.NODE_ENV === 'production' && provedor !== 'supabase') throw new Error('Produção exige UPLOAD_STORAGE=supabase para persistir imagens.');
  if (provedor === 'local') return { provedor };
  const origem = origemPublica(env.SUPABASE_URL, 'SUPABASE_URL', true);
  const bucket = env.SUPABASE_STORAGE_BUCKET;
  const chave = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(bucket || '') || !chave) {
    throw new Error('Configure SUPABASE_STORAGE_BUCKET e SUPABASE_SECRET_KEY no backend.');
  }
  return { provedor, origem, bucket, chave };
}

export function validarProducao(env = process.env) {
  if (env.NODE_ENV !== 'production') throw new Error('A inicialização de nuvem exige NODE_ENV=production.');
  configuracaoHttp(env);
  configuracaoBanco(env);
  configuracaoStorage(env);
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) throw new Error('Configure ADMIN_EMAIL e ADMIN_PASSWORD para provisionar o administrador.');
  if (env.ADMIN_PASSWORD.length < 12 || env.ADMIN_PASSWORD.length > 100) throw new Error('ADMIN_PASSWORD na nuvem deve ter entre 12 e 100 caracteres.');
}
