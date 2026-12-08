export async function api(path, { method = 'GET', body, signal } = {}) {
  const multipart = body instanceof FormData;
  let response;
  try { response = await fetch(`/api${path}`, {
    // O plano gratuito pode demorar para despertar; não repetir POST automaticamente.
    method, credentials: 'same-origin', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(import.meta.env.PROD ? 90000 : 10000)]) : AbortSignal.timeout(import.meta.env.PROD ? 90000 : 10000),
    headers: {
      ...(body && !multipart ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}),
  }); } catch (e) {
    if (signal?.aborted) throw e;
    throw new Error('Não foi possível acessar o servidor. Verifique a conexão e tente novamente.');
  }
  let data;
  try { data = await response.json(); } catch { throw new Error('Não foi possível carregar os dados. Tente novamente em instantes.'); }
  if (!response.ok) {
    if ((response.status === 401 && !path.startsWith('/auth/')) || (data.erro === 'CONTA_SUSPENSA' && path !== '/auth/login')) window.dispatchEvent(new CustomEvent('sessao-encerrada', { detail: { mensagem: data.mensagem } }));
    const erro = new Error(data.mensagem || 'Não foi possível concluir a operação.');
    erro.status = response.status;
    erro.codigo = data.erro;
    throw erro;
  }
  return data;
}
