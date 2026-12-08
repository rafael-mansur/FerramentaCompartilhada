import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { getPrisma } from '../lib/prisma.js';
import { criarSenhaHash, conferirSenha } from '../lib/senhas.js';
import { exigir, texto } from '../utils/validacao.js';
import { encerrarSessao, exigirAutenticacao, iniciarSessao, limitarAcesso, usuarioSeguro } from '../middlewares/autenticacao.js';

const routes = Router();
// Mesmo custo de hash para e-mail desconhecido ou conta antiga sem senha.
const hashAusente = `scrypt$131072$8$1$${randomBytes(16).toString('hex')}$${randomBytes(64).toString('hex')}`;
function emailValido(valor) {
  const email = texto(valor, 'E-mail', 254).toLowerCase();
  exigir(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Informe um e-mail válido.');
  return email;
}
function senhaValida(valor, cadastro = false) {
  exigir(typeof valor === 'string' && valor.length >= (cadastro ? 8 : 1),
    cadastro ? 'A senha deve ter no mínimo 8 caracteres.' : 'Informe seu e-mail e sua senha.');
  exigir(valor.length <= (cadastro ? 100 : 128),
    cadastro ? 'Não foi possível usar essa senha.' : 'Informe seu e-mail e sua senha.');
  return valor;
}

routes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
routes.post('/cadastro', limitarAcesso, async (req, res) => {
  const nome = texto(req.body?.nome, 'Nome', 100).replace(/\s+/g, ' ');
  exigir(nome.length >= 2, 'Informe seu nome com pelo menos dois caracteres.');
  const email = emailValido(req.body?.email);
  const senha = senhaValida(req.body?.senha, true);
  const telefoneRecebido = texto(req.body?.telefone, 'Telefone', 30);
  exigir(/^[+\d\s().-]+$/.test(telefoneRecebido), 'Informe um telefone válido com DDD.');
  const telefone = telefoneRecebido.replace(/\D/g, '');
  exigir(/^(?:55)?\d{10,11}$/.test(telefone), 'Informe um telefone com DDD (10 ou 11 dígitos, com 55 opcional).');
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
  await iniciarSessao(req, res, usuario.id);
  res.json(Object.fromEntries(Object.keys(usuarioSeguro).map((chave) => [chave, usuario[chave]])));
});
routes.get('/eu', exigirAutenticacao, (req, res) => res.json(req.usuario));
routes.post('/logout', async (req, res) => {
  await encerrarSessao(req, res);
  res.json({ mensagem: 'Você saiu da sua conta.' });
});

export default routes;
