import { getPrisma } from '../lib/prisma.js';
import { conferirSenha, criarSenhaHash } from '../lib/senhas.js';
import { exigir } from '../utils/validacao.js';
import { nomeValido, emailValido, telefoneValido, senhaValida } from '../utils/conta.js';
import { iniciarSessao, usuarioSeguro } from '../middlewares/autenticacao.js';
import { gravarCapa, removerCapa } from '../middlewares/capa.js';
import { avaliacaoUsuario, denunciasEnviadas } from './estatisticas.js';

const camposPerfil = { ...usuarioSeguro, createdAt: true };
const apresentar = async (usuario) => {
  const [avaliacao, denuncias] = await Promise.all([avaliacaoUsuario(usuario.id), denunciasEnviadas(usuario.id)]);
  return { ...usuario, avaliacao, denuncias };
};

async function bloquearUsuario(tx, id) {
  await tx.$queryRaw`SELECT id FROM "Usuario" WHERE id = ${id} FOR UPDATE`;
  const usuario = await tx.usuario.findUnique({ where: { id } });
  exigir(usuario, 'Conta não encontrada.', 404, 'CONTA_NAO_ENCONTRADA');
  return usuario;
}

async function conferirSenhaAtual(senha, usuario) {
  senhaValida(senha);
  exigir(await conferirSenha(senha, usuario.senhaHash), 'Senha atual incorreta.', 403, 'SENHA_ATUAL_INCORRETA');
}

async function renovarSessoes(tx, req, res) {
  await tx.sessao.deleteMany({ where: { usuarioId: req.usuario.id } });
  await iniciarSessao(req, res, req.usuario.id, tx);
}

export async function consultarPerfil(id) {
  return apresentar(await getPrisma().usuario.findUniqueOrThrow({ where: { id }, select: camposPerfil }));
}

export async function atualizarPerfil(req, res) {
  const data = { nome: nomeValido(req.body?.nome), email: emailValido(req.body?.email), telefone: telefoneValido(req.body?.telefone) };
  try {
    const salvo = await getPrisma().$transaction(async (tx) => {
      const atual = await bloquearUsuario(tx, req.usuario.id);
      const mudouEmail = data.email !== atual.email;
      if (mudouEmail) await conferirSenhaAtual(req.body?.senhaAtual, atual);
      const usuario = await tx.usuario.update({ where: { id: atual.id }, data, select: camposPerfil });
      if (mudouEmail) await renovarSessoes(tx, req, res);
      return usuario;
    }, { timeout: 10000 });
    return apresentar(salvo);
  } catch (erro) {
    if (erro.code === 'P2002') exigir(false, 'Este e-mail já está cadastrado.', 409, 'EMAIL_CADASTRADO');
    throw erro;
  }
}

export async function alterarSenha(req, res) {
  const senhaNova = senhaValida(req.body?.senhaNova, true);
  exigir(senhaNova === req.body?.confirmacaoSenha, 'A confirmação deve ser igual à nova senha.');
  senhaValida(req.body?.senhaAtual);
  const senhaHash = await criarSenhaHash(senhaNova);
  const usuario = await getPrisma().$transaction(async (tx) => {
    const atual = await bloquearUsuario(tx, req.usuario.id);
    await conferirSenhaAtual(req.body.senhaAtual, atual);
    const salvo = await tx.usuario.update({ where: { id: atual.id }, data: { senhaHash }, select: camposPerfil });
    await renovarSessoes(tx, req, res);
    return salvo;
  }, { timeout: 10000 });
  return apresentar(usuario);
}

async function limparFotoSemUso(url) {
  if (!url) return;
  try {
    const [usuarios, ferramentas] = await Promise.all([
      getPrisma().usuario.count({ where: { fotoUrl: url } }),
      getPrisma().ferramenta.count({ where: { imagemUrl: url } }),
    ]);
    if (!usuarios && !ferramentas) await removerCapa(url);
  } catch { console.error('Não foi possível conferir a remoção da foto anterior.'); }
}

export async function atualizarFoto(id, arquivo, remover = false) {
  exigir(remover || arquivo, 'Escolha uma foto para enviar.');
  let novaFoto, anterior;
  let salvo;
  try {
    salvo = await getPrisma().$transaction(async (tx) => {
      const usuario = await bloquearUsuario(tx, id);
      anterior = usuario.fotoUrl;
      novaFoto = remover ? null : await gravarCapa(arquivo);
      return tx.usuario.update({ where: { id }, data: { fotoUrl: novaFoto }, select: camposPerfil });
    }, { timeout: 10000 });
  } catch (erro) {
    if (novaFoto) await removerCapa(novaFoto);
    throw erro;
  }
  if (anterior !== novaFoto) await limparFotoSemUso(anterior);
  return apresentar(salvo);
}
