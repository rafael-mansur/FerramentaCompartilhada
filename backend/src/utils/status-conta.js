import { exigir } from './validacao.js';

export function statusEfetivo(usuario, agora = new Date()) {
  if (usuario.statusConta === 'SUSPENSA_TEMPORARIA' && usuario.suspensoAte && usuario.suspensoAte <= agora) return 'ATIVA';
  return usuario.statusConta || 'ATIVA';
}

export function contasDisponiveis(agora = new Date()) {
  return { OR: [{ statusConta: 'ATIVA' }, { statusConta: 'SUSPENSA_TEMPORARIA', suspensoAte: { lte: agora } }] };
}

export function exigirContaAtiva(usuario) {
  const status = statusEfetivo(usuario);
  const motivo = usuario.motivoSuspensao || 'Entre em contato com a administração.';
  const data = usuario.suspensoAte?.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  exigir(status === 'ATIVA', status === 'SUSPENSA_PERMANENTE'
    ? `Sua conta foi suspensa permanentemente. Motivo: ${motivo}`
    : `Sua conta está suspensa até ${data || 'nova decisão da administração'}. Motivo: ${motivo}`,
  403, 'CONTA_SUSPENSA');
}
