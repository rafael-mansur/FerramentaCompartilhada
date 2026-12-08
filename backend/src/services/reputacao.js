import { getPrisma } from '../lib/prisma.js';
import { exigir, idValido, texto } from '../utils/validacao.js';
import { bloquearFerramenta } from './ferramentas.js';
import { resumoNotas } from './estatisticas.js';
import { notificar, notificarAdministradores } from './notificacoes.js';

export const motivosDenuncia = ['FERRAMENTA_NAO_DEVOLVIDA', 'ANUNCIO_DIVERGENTE', 'COBRANCA_INDEVIDA', 'COMPORTAMENTO_INADEQUADO', 'OUTRO'];
const pessoaPublica = { id: true, nome: true, fotoUrl: true };
const camposAvaliacao = { id: true, nota: true, comentario: true, createdAt: true, avaliador: { select: pessoaPublica } };
const camposDenuncia = {
  id: true, motivo: true, descricao: true, status: true, createdAt: true, resolucaoMotivo: true, resolvidaEm: true,
  denunciado: { select: pessoaPublica },
  reserva: { select: { id: true, ferramenta: { select: { id: true, titulo: true } } } },
};

function validarAvaliacao(body) {
  exigir(Number.isInteger(body?.nota) && body.nota >= 1 && body.nota <= 5, 'Escolha uma nota inteira de 1 a 5 estrelas.');
  const comentario = body.comentario == null || (typeof body.comentario === 'string' && !body.comentario.trim()) ? null : texto(body.comentario, 'Comentário', 500);
  return { nota: body.nota, comentario };
}

async function contextoReserva(tx, reservaId, usuarioId) {
  const inicial = await tx.reserva.findUnique({ where: { id: reservaId } });
  exigir(inicial, 'Reserva não encontrada.', 404, 'NAO_ENCONTRADO');
  const ferramenta = await bloquearFerramenta(tx, inicial.ferramentaId);
  const reserva = await tx.reserva.findUniqueOrThrow({ where: { id: reservaId } });
  exigir(usuarioId === reserva.solicitanteId || usuarioId === ferramenta.proprietarioId,
    'Somente os participantes da reserva podem realizar esta ação.', 403, 'NAO_PERMITIDO');
  exigir(reserva.solicitanteId !== ferramenta.proprietarioId, 'A reserva deve envolver pessoas diferentes.', 403, 'NAO_PERMITIDO');
  return { reserva, ferramenta, outroId: usuarioId === reserva.solicitanteId ? ferramenta.proprietarioId : reserva.solicitanteId };
}

export async function avaliarReserva(reservaId, usuarioId, body, anuncio = false) {
  const data = validarAvaliacao(body);
  try {
    return await getPrisma().$transaction(async (tx) => {
      const { reserva, ferramenta, outroId } = await contextoReserva(tx, reservaId, usuarioId);
      exigir(reserva.status === 'CONCLUIDA', 'Você só pode avaliar após a conclusão da reserva.', 409, 'RESERVA_NAO_CONCLUIDA');
      if (anuncio) {
        exigir(reserva.solicitanteId === usuarioId, 'Somente quem utilizou a ferramenta pode avaliar o anúncio.', 403, 'NAO_PERMITIDO');
        const avaliacao = await tx.avaliacaoAnuncio.create({ data: { ...data, reservaId, avaliadorId: usuarioId, ferramentaId: ferramenta.id }, select: camposAvaliacao });
        await notificar(tx, ferramenta.proprietarioId, 'AVALIACAO_ANUNCIO', 'Seu anúncio recebeu uma avaliação', `O anúncio "${ferramenta.titulo}" recebeu ${data.nota} de 5 estrelas.`, { reservaId });
        return avaliacao;
      }
      const avaliacao = await tx.avaliacaoUsuario.create({ data: { ...data, reservaId, avaliadorId: usuarioId, avaliadoId: outroId }, select: camposAvaliacao });
      await notificar(tx, outroId, 'AVALIACAO_USUARIO', 'Você recebeu uma avaliação', `Você recebeu ${data.nota} de 5 estrelas pela reserva #${reservaId}. Veja os detalhes no seu perfil.`, { reservaId });
      return avaliacao;
    });
  } catch (erro) {
    if (erro.code === 'P2002') exigir(false, 'Você já enviou essa avaliação para esta reserva.', 409, 'AVALIACAO_EXISTENTE');
    throw erro;
  }
}

export async function denunciarUsuario(reservaId, usuarioId, body) {
  exigir(motivosDenuncia.includes(body?.motivo), 'Selecione um motivo válido.');
  const descricao = texto(body?.descricao, 'Descrição', 2000);
  exigir(descricao.length >= 10, 'Descreva o ocorrido com pelo menos 10 caracteres.');
  try {
    return await getPrisma().$transaction(async (tx) => {
      const { outroId } = await contextoReserva(tx, reservaId, usuarioId);
      const denuncia = await tx.denunciaUsuario.create({ data: { reservaId, denuncianteId: usuarioId, denunciadoId: outroId, motivo: body.motivo, descricao }, select: camposDenuncia });
      await notificarAdministradores(tx, 'Nova denúncia recebida', `A denúncia #${denuncia.id} da reserva #${reservaId} aguarda análise.`, { reservaId, denunciaId: denuncia.id });
      return denuncia;
    });
  } catch (erro) {
    if (erro.code === 'P2002') exigir(false, 'Você já registrou uma denúncia nesta reserva.', 409, 'DENUNCIA_EXISTENTE');
    throw erro;
  }
}

function paginacao(query) {
  const pagina = idValido(query.pagina || '1');
  exigir(pagina <= 10000, 'Página inválida.');
  return { pagina, skip: (pagina - 1) * 10, take: 10 };
}

export async function listarAvaliacoes(id, query, usuarioId, anuncio = false) {
  const prisma = getPrisma();
  if (anuncio) {
    const item = await prisma.ferramenta.findUnique({ where: { id }, select: { ativa: true, proprietarioId: true } });
    exigir(item, 'Anúncio não encontrado.', 404, 'NAO_ENCONTRADO');
    if (!item.ativa && item.proprietarioId !== usuarioId) {
      exigir(await prisma.reserva.count({ where: { ferramentaId: id, solicitanteId: usuarioId } }), 'Anúncio não encontrado.', 404, 'NAO_ENCONTRADO');
    }
  } else exigir(await prisma.usuario.findUnique({ where: { id }, select: { id: true } }), 'Usuário não encontrado.', 404, 'NAO_ENCONTRADO');
  const model = anuncio ? prisma.avaliacaoAnuncio : prisma.avaliacaoUsuario;
  const where = anuncio ? { ferramentaId: id } : { avaliadoId: id };
  const { pagina, ...limites } = paginacao(query);
  const [resumo, avaliacoes] = await Promise.all([
    model.aggregate({ where, _avg: { nota: true }, _count: { _all: true } }),
    model.findMany({ where, select: camposAvaliacao, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...limites }),
  ]);
  return { ...resumoNotas(resumo), avaliacoes, pagina, totalPaginas: Math.ceil(resumo._count._all / 10) };
}

export async function listarDenuncias(usuarioId, query) {
  const { pagina, ...limites } = paginacao(query);
  const where = { denuncianteId: usuarioId };
  const [quantidade, denuncias] = await Promise.all([
    getPrisma().denunciaUsuario.count({ where }),
    getPrisma().denunciaUsuario.findMany({ where, select: camposDenuncia, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...limites }),
  ]);
  return { denuncias, quantidade, pagina, totalPaginas: Math.ceil(quantidade / 10) };
}
