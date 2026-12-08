import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

export default function Notificacoes({ atualizado }) {
  const [pagina, setPagina] = useState(1);
  const [revisao, setRevisao] = useState(0);
  const [estado, setEstado] = useState({ dados: null, erro: '', carregando: true });
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  useEffect(() => {
    const atualizar = () => setRevisao(n => n + 1);
    const timer = setInterval(atualizar, 30000);
    window.addEventListener('focus', atualizar);
    return () => { clearInterval(timer); window.removeEventListener('focus', atualizar); };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setEstado(atual => ({ ...atual, erro: '', carregando: true }));
    api(`/notificacoes?pagina=${pagina}`, { signal: controller.signal }).then(dados => {
      if (!controller.signal.aborted) setEstado({ dados, erro: '', carregando: false });
    }).catch(e => { if (!controller.signal.aborted) setEstado({ dados: null, erro: e.message, carregando: false }); });
    return () => controller.abort();
  }, [pagina, revisao]);
  async function marcar(path) {
    setOcupado(true); setErro('');
    try { await api(path, { method: 'PUT' }); setRevisao(n => n + 1); atualizado(); }
    catch (e) { setErro(e.message); }
    finally { setOcupado(false); }
  }
  return <section className="notifications-page"><div className="section-heading"><div><p className="eyebrow">Sua conta</p><h2>Notificações</h2></div><button className="secondary" disabled={ocupado || !estado.dados?.naoLidas} onClick={() => marcar('/notificacoes/lidas')}>Marcar todas como lidas</button></div>
    <p className="muted">Acompanhe reservas, avaliações e mensagens da administração.</p>
    {(erro || estado.erro) && <p className="notice notice-error" role="alert">{erro || estado.erro}</p>}
    {estado.erro && <button className="secondary" onClick={() => setRevisao(n => n + 1)}>Tentar novamente</button>}
    {estado.carregando && <p role="status">Carregando notificações…</p>}
    {estado.dados?.quantidade === 0 && <p className="empty">Você ainda não recebeu notificações.</p>}
    <div className="list">{estado.dados?.notificacoes.map(item => <article key={item.id} className={`notification-card ${item.lidaEm ? '' : 'notification-unread'}`}>
      <div className="notification-heading"><h3>{item.titulo}</h3>{!item.lidaEm && <span className="badge">Nova</span>}</div>
      <p className="review-comment">{item.mensagem}</p><div className="notification-footer"><time className="muted" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('pt-BR')}</time>{!item.lidaEm && <button className="secondary" disabled={ocupado} onClick={() => marcar(`/notificacoes/${item.id}/lida`)}>Marcar como lida</button>}</div>
    </article>)}</div>
    {estado.dados?.totalPaginas > 1 && <div className="review-pagination"><button className="secondary" disabled={pagina <= 1 || ocupado} onClick={() => setPagina(n => n - 1)}>Anterior</button><span>Página {pagina} de {estado.dados.totalPaginas}</span><button className="secondary" disabled={pagina >= estado.dados.totalPaginas || ocupado} onClick={() => setPagina(n => n + 1)}>Próxima</button></div>}
  </section>;
}
