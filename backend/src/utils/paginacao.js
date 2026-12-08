import { exigir, idValido } from './validacao.js';

export function paginacao(query) {
  const pagina = idValido(query.pagina || '1');
  exigir(pagina <= 10000, 'Página inválida.');
  return { pagina, skip: (pagina - 1) * 10, take: 10 };
}
