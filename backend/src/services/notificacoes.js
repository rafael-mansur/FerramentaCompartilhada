import { getPrisma } from '../lib/prisma.js';
import { exigir } from '../utils/validacao.js';
import { paginacao } from '../utils/paginacao.js';

export function notificar(tx, usuarioId, tipo, titulo, mensagem, referencias = {}) {
  return tx.notificacao.create({ data: { usuarioId, tipo, titulo, mensagem, reservaId: referencias.reservaId, denunciaId: referencias.denunciaId } });
}

export async function notificarAdministradores(tx, titulo, mensagem, referencias) {
  const admins = await tx.usuario.findMany({ where: { papel: 'ADMIN' }, select: { id: true } });
  for (const admin of admins) await notificar(tx, admin.id, 'DENUNCIA_RECEBIDA', titulo, mensagem, referencias);
}

export async function listarNotificacoes(usuarioId, query) {
  const { pagina, ...limites } = paginacao(query);
  const where = { usuarioId };
  const [quantidade, naoLidas, notificacoes] = await Promise.all([
    getPrisma().notificacao.count({ where }),
    getPrisma().notificacao.count({ where: { ...where, lidaEm: null } }),
    getPrisma().notificacao.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...limites,
      select: { id: true, tipo: true, titulo: true, mensagem: true, reservaId: true, denunciaId: true, lidaEm: true, createdAt: true } }),
  ]);
  return { notificacoes, quantidade, naoLidas, pagina, totalPaginas: Math.ceil(quantidade / 10) };
}

export async function marcarLida(id, usuarioId) {
  const where = { id, usuarioId };
  exigir(await getPrisma().notificacao.findFirst({ where, select: { id: true } }), 'Notificação não encontrada.', 404, 'NAO_ENCONTRADO');
  await getPrisma().notificacao.updateMany({ where: { ...where, lidaEm: null }, data: { lidaEm: new Date() } });
  return { mensagem: 'Notificação marcada como lida.' };
}
