import { getPrisma } from '../lib/prisma.js';

export function resumoNotas(resultado) {
  return { media: resultado._avg.nota === null ? null : Math.round(resultado._avg.nota * 10) / 10, quantidade: resultado._count._all };
}

export async function avaliacaoUsuario(usuarioId) {
  return resumoNotas(await getPrisma().avaliacaoUsuario.aggregate({ where: { avaliadoId: usuarioId }, _avg: { nota: true }, _count: { _all: true } }));
}

export async function avaliacoesAnuncios(ids) {
  if (!ids.length) return {};
  const grupos = await getPrisma().avaliacaoAnuncio.groupBy({ by: ['ferramentaId'], where: { ferramentaId: { in: ids } }, _avg: { nota: true }, _count: { _all: true } });
  const porId = new Map(grupos.map(grupo => [grupo.ferramentaId, grupo]));
  return Object.fromEntries(ids.map(id => {
    const grupo = porId.get(id);
    return [id, grupo ? resumoNotas(grupo) : { media: null, quantidade: 0 }];
  }));
}

export async function denunciasEnviadas(usuarioId) {
  const [quantidade, abertas] = await Promise.all([
    getPrisma().denunciaUsuario.count({ where: { denuncianteId: usuarioId } }),
    getPrisma().denunciaUsuario.count({ where: { denuncianteId: usuarioId, status: { in: ['ABERTA', 'EM_ANALISE'] } } }),
  ]);
  return { quantidade, abertas };
}
