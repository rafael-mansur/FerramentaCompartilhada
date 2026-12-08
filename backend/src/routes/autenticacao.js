import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { getPrisma } from '../lib/prisma.js';
import { criarSenhaHash, conferirSenha } from '../lib/senhas.js';
import { exigir } from '../utils/validacao.js';
import { nomeValido, emailValido, telefoneValido, senhaValida } from '../utils/conta.js';
import { exigirContaAtiva } from '../utils/status-conta.js';
import { encerrarSessao, exigirAutenticacao, iniciarSessao, limitarAcesso, usuarioSeguro } from '../middlewares/autenticacao.js';

const routes = Router();
// Mesmo custo de hash para e-mail desconhecido ou conta antiga sem senha.
const hashAusente = `scrypt$131072$8$1$${randomBytes(16).toString('hex')}$${randomBytes(64).toString('hex')}`;

routes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
routes.post('/cadastro', limitarAcesso, async (req, res) => {
  const nome = nomeValido(req.body?.nome);
  const email = emailValido(req.body?.email);
  exigir(email !== process.env.ADMIN_EMAIL?.trim().toLowerCase(), 'Este e-mail não está disponível para cadastro.', 409, 'EMAIL_CADASTRADO');
  const senha = senhaValida(req.body?.senha, true);
  const telefone = telefoneValido(req.body?.telefone);
  const prisma = getPrisma();
  exigir(!await prisma.usuario.findUnique({ where: { email }, select: { id: true } }), 'Este e-mail já está cadastrado.', 409, 'EMAIL_CADASTRADO');
  const senhaHash = await criarSenhaHash(senha);
  try {
    const usuario = await prisma.$transaction(async (tx) => {
      const criado = await tx.usuario.create({ data: { nome, email, telefone, senhaHash }, select: usuarioSeguro });
      await iniciarSessao(req, res, criado.id, tx);
      return criado;
    });
    res.status(201).json(usuario);
  } catch (erro) {
    if (erro.code === 'P2002') exigir(false, 'Este e-mail já está cadastrado.', 409, 'EMAIL_CADASTRADO');
    throw erro;
  }
});
routes.post('/login', limitarAcesso, async (req, res) => {
  const email = emailValido(req.body?.email);
  const senha = senhaValida(req.body?.senha);
  const usuario = await getPrisma().usuario.findUnique({ where: { email } });
  const valida = await conferirSenha(senha, usuario?.senhaHash || hashAusente);
  exigir(usuario?.senhaHash && valida, 'E-mail ou senha incorretos.', 401, 'CREDENCIAIS_INVALIDAS');
  const conta = await getPrisma().$transaction(async (tx) => {
    // Serializa emissão de sessão com trocas de senha/e-mail no perfil.
    await tx.$queryRaw`SELECT id FROM "Usuario" WHERE id = ${usuario.id} FOR UPDATE`;
    const atual = await tx.usuario.findUnique({ where: { id: usuario.id } });
    exigir(atual?.senhaHash === usuario.senhaHash && atual?.email === email,
      'E-mail ou senha incorretos.', 401, 'CREDENCIAIS_INVALIDAS');
    exigirContaAtiva(atual);
    await iniciarSessao(req, res, usuario.id, tx);
    return Object.fromEntries(Object.keys(usuarioSeguro).map((chave) => [chave, atual[chave]]));
  });
  res.json(conta);
});
routes.get('/eu', exigirAutenticacao, (req, res) => res.json(req.usuario));
routes.post('/logout', async (req, res) => {
  await encerrarSessao(req, res);
  res.json({ mensagem: 'Você saiu da sua conta.' });
});

export default routes;
