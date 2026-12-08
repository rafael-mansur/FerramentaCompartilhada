import { getPrisma } from '../src/lib/prisma.js';
import { criarSenhaHash } from '../src/lib/senhas.js';
import { emailValido, senhaValida } from '../src/utils/conta.js';

const prisma = getPrisma();
try {
  const email = emailValido(process.env.ADMIN_EMAIL);
  const senha = senhaValida(process.env.ADMIN_PASSWORD, true);
  if (process.env.NODE_ENV === 'production' && senha.length < 12) throw new Error('Use ao menos 12 caracteres em ADMIN_PASSWORD na nuvem.');
  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente && existente.papel !== 'ADMIN') throw new Error('O e-mail configurado já pertence a uma conta comum; não será promovida automaticamente.');
  if (!existente) await prisma.usuario.create({ data: { nome: 'Administrador', email, telefone: '11900000000', papel: 'ADMIN', senhaHash: await criarSenhaHash(senha) } });
  console.log(existente ? 'Conta administrativa já configurada; senha e dados preservados.' : 'Conta administrativa criada. Credenciais não foram exibidas.');
} catch (erro) {
  console.error('Não foi possível configurar o administrador:', erro.status ? erro.message : erro.message?.startsWith('O e-mail configurado') ? erro.message : 'Confira ADMIN_EMAIL, ADMIN_PASSWORD e as migrações.');
  process.exitCode = 1;
} finally { await prisma.$disconnect(); }
