import { validarProducao } from '../src/lib/ambiente.js';

try {
  validarProducao();
  console.log('Configuração de produção validada. Credenciais não foram exibidas.');
} catch (erro) {
  console.error(erro.message?.includes('URL') && !/^(APP_ORIGIN|SUPABASE_URL|DATABASE_URL)/.test(erro.message)
    ? 'Confira as URLs configuradas para produção.' : erro.message);
  process.exitCode = 1;
}
