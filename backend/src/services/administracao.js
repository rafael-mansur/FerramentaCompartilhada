import { getPrisma } from '../lib/prisma.js';
import { exigir, texto } from '../utils/validacao.js';
import { paginacao } from '../utils/paginacao.js';
import { contasDisponiveis, statusEfetivo } from '../utils/status-conta.js';
import { notificar } from './notificacoes.js';

const camposUsuario = { id: true, nome: true, email: true, telefone: true, fotoUrl: true, papel: true, statusConta: true, suspensoAte: true, motivoSuspensao: true, createdAt: true };
const usuarioApresentado = usuario => ({ ...usuario, statusConta: statusEfetivo(usuario) });
const acoesUsuario = ['ADVERTENCIA', 'SUSPENSAO_TEMPORARIA', 'SUSPENSAO_PERMANENTE', 'REATIVACAO'];
const acoesDenuncia = ['INICIAR_ANALISE', 'RESOLVER', 'IMPROCEDENTE', ...acoesUsuario.filter(acao => acao !== 'REATIVACAO')];

export async function listarUsuarios(query) {
  const { pagina, ...limites } = paginacao(query);
  const AND = [];
  if (query.busca) {
    const busca = texto(query.busca, 'Busca', 100);
    AND.push({ OR: [{ nome: { contains: busca, mode: 'insensitive' } }, { email: { contains: busca, mode: 'insensitive' } }] });
  }
  if (query.status) {
    exigir(['ATIVA', 'SUSPENSA_TEMPORARIA', 'SUSPENSA_PERMANENTE'].includes(query.status), 'Status de conta inválido.');
    AND.push(query.status === 'ATIVA' ? contasDisponiveis() : { statusConta: query.status, ...(query.status === 'SUSPENSA_TEMPORARIA' ? { suspensoAte: { gt: new Date() } } : {}) });
  }
  const where = { AND };
  const [quantidade, usuarios] = await Promise.all([
    getPrisma().usuario.count({ where }),
    getPrisma().usuario.findMany({ where, select: camposUsuario, orderBy: { id: 'desc' }, ...limites }),
  ]);
  return { usuarios: usuarios.map(usuarioApresentado), quantidade, pagina, totalPaginas: Math.ceil(quantidade / 10) };
}

export async function consultarUsuario(id) {
  const usuario = await getPrisma().usuario.findUnique({ where: { id }, select: camposUsuario });
  exigir(usuario, 'Usuário não encontrado.', 404, 'NAO_ENCONTRADO');
  const historico = await getPrisma().acaoModeracao.findMany({ where: { usuarioId: id }, orderBy: { id: 'desc' }, take: 20,
    select: { id: true, tipo: true, motivo: true, suspensoAte: true, denunciaId: true, createdAt: true, administrador: { select: { id: true, nome: true } } } });
  return { ...usuarioApresentado(usuario), historico };
}

function validarDecisao(body, denuncia = false) {
  exigir((denuncia ? acoesDenuncia : acoesUsuario).includes(body?.acao), 'Escolha uma ação válida.');
  const motivo = texto(body?.motivo, 'Motivo da decisão', 2000);
  exigir(motivo.length >= 10, 'Descreva o motivo com pelo menos 10 caracteres.');
  let suspensoAte = null;
  if (body.acao === 'SUSPENSAO_TEMPORARIA') {
    exigir(typeof body.suspensoAte === 'string' && body.suspensoAte.length <= 40, 'Informe o término da suspensão.');
    suspensoAte = new Date(body.suspensoAte);
    exigir(!Number.isNaN(suspensoAte.valueOf()) && suspensoAte.toISOString() === body.suspensoAte && suspensoAte > new Date(), 'O término da suspensão deve ser uma data futura válida.');
  }
  return { acao: body.acao, motivo, suspensoAte };
}

async function aplicarAcao(tx, administradorId, usuarioId, decisao, denunciaId) {
  await tx.$queryRaw`SELECT id FROM "Usuario" WHERE id = ${usuarioId} FOR UPDATE`;
  const usuario = await tx.usuario.findUnique({ where: { id: usuarioId } });
  exigir(usuario, 'Usuário não encontrado.', 404, 'NAO_ENCONTRADO');
  exigir(usuario.papel !== 'ADMIN' && usuario.id !== administradorId, 'Contas administrativas são protegidas contra essas ações.', 403, 'ADMIN_PROTEGIDO');
  if (decisao.acao === 'REATIVACAO') exigir(statusEfetivo(usuario) !== 'ATIVA', 'A conta já está ativa.', 409, 'CONTA_ATIVA');
  let titulo, mensagem, tipo;
  if (decisao.acao === 'ADVERTENCIA') {
    titulo = 'Advertência da administração'; mensagem = `Você recebeu uma advertência. Motivo: ${decisao.motivo}`; tipo = 'ADVERTENCIA';
  } else {
    const statusConta = decisao.acao === 'REATIVACAO' ? 'ATIVA' : decisao.acao === 'SUSPENSAO_TEMPORARIA' ? 'SUSPENSA_TEMPORARIA' : 'SUSPENSA_PERMANENTE';
    await tx.usuario.update({ where: { id: usuarioId }, data: {
      statusConta, suspensoAte: decisao.suspensoAte,
      motivoSuspensao: statusConta === 'ATIVA' ? null : decisao.motivo,
    } });
    await tx.sessao.deleteMany({ where: { usuarioId } });
    tipo = statusConta === 'ATIVA' ? 'REATIVACAO' : 'SUSPENSAO';
    titulo = statusConta === 'ATIVA' ? 'Sua conta foi reativada' : 'Sua conta foi suspensa';
    const prazo = decisao.suspensoAte?.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
    mensagem = statusConta === 'ATIVA' ? `Sua conta foi reativada. Motivo: ${decisao.motivo}`
      : `${prazo ? `Suspensão até ${prazo}` : 'Suspensão permanente'}. Motivo: ${decisao.motivo}`;
  }
  const registro = await tx.acaoModeracao.create({ data: { administradorId, usuarioId, denunciaId, tipo: decisao.acao, motivo: decisao.motivo, suspensoAte: decisao.suspensoAte } });
  await notificar(tx, usuarioId, tipo, titulo, mensagem, { denunciaId });
  return registro;
}

export async function moderarUsuario(administradorId, usuarioId, body) {
  const decisao = validarDecisao(body);
  await getPrisma().$transaction(tx => aplicarAcao(tx, administradorId, usuarioId, decisao));
  return consultarUsuario(usuarioId);
}

const camposDenuncia = {
  id: true, motivo: true, descricao: true, status: true, createdAt: true, resolucaoMotivo: true, resolvidaEm: true,
  denunciante: { select: { id: true, nome: true, email: true } },
  denunciado: { select: camposUsuario },
  reserva: { select: { id: true, status: true, dataRetirada: true, dataDevolucao: true, ferramenta: { select: { id: true, titulo: true } } } },
};

export async function listarDenunciasAdmin(query) {
  const { pagina, ...limites } = paginacao(query);
  if (query.status) exigir(['ABERTA', 'EM_ANALISE', 'RESOLVIDA', 'IMPROCEDENTE'].includes(query.status), 'Status de denúncia inválido.');
  const where = query.status ? { status: query.status } : {};
  const [quantidade, denuncias] = await Promise.all([
    getPrisma().denunciaUsuario.count({ where }),
    getPrisma().denunciaUsuario.findMany({ where, select: camposDenuncia, orderBy: { id: 'desc' }, ...limites }),
  ]);
  return { denuncias: denuncias.map(item => ({ ...item, denunciado: usuarioApresentado(item.denunciado) })), quantidade, pagina, totalPaginas: Math.ceil(quantidade / 10) };
}

export async function decidirDenuncia(administradorId, denunciaId, body) {
  const decisao = validarDecisao(body, true);
  return getPrisma().$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "DenunciaUsuario" WHERE id = ${denunciaId} FOR UPDATE`;
    const denuncia = await tx.denunciaUsuario.findUnique({ where: { id: denunciaId } });
    exigir(denuncia, 'Denúncia não encontrada.', 404, 'NAO_ENCONTRADO');
    exigir(['ABERTA', 'EM_ANALISE'].includes(denuncia.status), 'Essa denúncia já foi encerrada.', 409, 'DENUNCIA_ENCERRADA');
    let status;
    if (decisao.acao === 'INICIAR_ANALISE') {
      exigir(denuncia.status === 'ABERTA', 'Essa denúncia já está em análise.', 409, 'DENUNCIA_EM_ANALISE');
      status = 'EM_ANALISE';
    } else status = decisao.acao === 'IMPROCEDENTE' ? 'IMPROCEDENTE' : 'RESOLVIDA';
    if (acoesUsuario.includes(decisao.acao)) await aplicarAcao(tx, administradorId, denuncia.denunciadoId, decisao, denunciaId);
    else await tx.acaoModeracao.create({ data: { administradorId, usuarioId: denuncia.denunciadoId, denunciaId,
      tipo: status === 'EM_ANALISE' ? 'DENUNCIA_EM_ANALISE' : status === 'IMPROCEDENTE' ? 'DENUNCIA_IMPROCEDENTE' : 'DENUNCIA_RESOLVIDA', motivo: decisao.motivo } });
    const salvo = await tx.denunciaUsuario.update({ where: { id: denunciaId }, data: {
      status, resolucaoMotivo: decisao.motivo, resolvidaPorId: administradorId, resolvidaEm: status === 'EM_ANALISE' ? null : new Date(),
    }, select: camposDenuncia });
    await notificar(tx, denuncia.denuncianteId, 'DENUNCIA_ATUALIZADA', `Denúncia #${denunciaId} atualizada`,
      `${status === 'EM_ANALISE' ? 'Sua denúncia está em análise' : status === 'IMPROCEDENTE' ? 'Sua denúncia foi considerada improcedente' : 'Sua denúncia foi resolvida'}. Motivo: ${decisao.motivo}`, { reservaId: denuncia.reservaId, denunciaId });
    return { ...salvo, denunciado: usuarioApresentado(salvo.denunciado) };
  }, { timeout: 10000 });
}
