import { exigir, texto } from './validacao.js';

export function nomeValido(valor) {
  const nome = texto(valor, 'Nome', 100).replace(/\s+/g, ' ');
  exigir(nome.length >= 2, 'Informe seu nome com pelo menos dois caracteres.');
  return nome;
}

export function emailValido(valor) {
  const email = texto(valor, 'E-mail', 254).toLowerCase();
  exigir(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Informe um e-mail válido.');
  return email;
}

export function telefoneValido(valor) {
  const recebido = texto(valor, 'Telefone', 30);
  exigir(/^[+\d\s().-]+$/.test(recebido), 'Informe um telefone válido com DDD.');
  const telefone = recebido.replace(/\D/g, '');
  exigir(/^(?:55)?\d{10,11}$/.test(telefone), 'Informe um telefone com DDD (10 ou 11 dígitos, com 55 opcional).');
  return telefone;
}

export function senhaValida(valor, nova = false) {
  exigir(typeof valor === 'string' && valor.length >= (nova ? 8 : 1),
    nova ? 'A senha deve ter no mínimo 8 caracteres.' : 'Informe sua senha atual.');
  exigir(valor.length <= (nova ? 100 : 128),
    nova ? 'Não foi possível usar essa senha.' : 'Informe sua senha atual.');
  return valor;
}
