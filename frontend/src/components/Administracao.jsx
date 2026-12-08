import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { motivosDenuncia } from './Reputacao.jsx';

const nomesAcoes = { ADVERTENCIA: 'Enviar advertência', SUSPENSAO_TEMPORARIA: 'Suspender temporariamente', SUSPENSAO_PERMANENTE: 'Suspender permanentemente', REATIVACAO: 'Reativar conta', INICIAR_ANALISE: 'Iniciar análise', RESOLVER: 'Resolver sem penalidade', IMPROCEDENTE: 'Considerar improcedente' };
const nomesStatus = { ATIVA: 'Ativa', SUSPENSA_TEMPORARIA: 'Suspensa temporariamente', SUSPENSA_PERMANENTE: 'Suspensa permanentemente', ABERTA: 'Aberta', EM_ANALISE: 'Em análise', RESOLVIDA: 'Resolvida', IMPROCEDENTE: 'Improcedente' };

function FormularioAcao({ opcoes, path, salvo }) {
  const [acao, setAcao] = useState(opcoes[0]);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  return <form className="admin-action-form" onSubmit={async e => {
    e.preventDefault(); setOcupado(true); setErro('');
    const body = Object.fromEntries(new FormData(e.currentTarget)); body.acao = acao;
    try {
      if (acao === 'SUSPENSAO_TEMPORARIA') body.suspensoAte = new Date(body.suspensoAte).toISOString();
      await api(path, { method: 'POST', body }); salvo('Decisão registrada. As notificações correspondentes foram enviadas.');
    } catch (e) { setErro(e.message); }
    finally { setOcupado(false); }
  }}>
    <fieldset disabled={ocupado}><label>Ação<select value={acao} onChange={e => setAcao(e.target.value)}>{opcoes.map(item => <option key={item} value={item}>{nomesAcoes[item]}</option>)}</select></label>
      {acao === 'SUSPENSAO_TEMPORARIA' && <label>Suspender até<input type="datetime-local" name="suspensoAte" required /></label>}
      <label>Motivo da decisão<textarea name="motivo" required minLength={10} maxLength={2000} rows={3} placeholder="Descreva o motivo que será comunicado ao usuário." /></label>
      {acao === 'SUSPENSAO_PERMANENTE' && <p className="notice notice-error">A pessoa perderá o acesso à conta até uma eventual reativação administrativa.</p>}
      {erro && <p className="notice notice-error" role="alert">{erro}</p>}
      <button type="submit">{ocupado ? 'Registrando…' : 'Aplicar decisão'}</button>
    </fieldset>
  </form>;
}

function UsuarioAdmin({ usuario, salvo }) {
  const [editar, setEditar] = useState(false);
  const [historico, setHistorico] = useState(null);
  const [erro, setErro] = useState('');
  return <article className="admin-card"><div className="admin-card-heading"><div><h3>{usuario.nome}</h3><p>{usuario.email} · {usuario.telefone || 'Telefone não informado'}</p></div><span className="badge">{usuario.papel === 'ADMIN' ? 'Administrador' : nomesStatus[usuario.statusConta]}</span></div>
    <p className="muted">Cadastro em {new Date(usuario.createdAt).toLocaleDateString('pt-BR')}{usuario.statusConta === 'SUSPENSA_TEMPORARIA' ? ` · Suspensão até ${new Date(usuario.suspensoAte).toLocaleString('pt-BR')}` : ''}</p>
    {usuario.statusConta !== 'ATIVA' && <p className="review-comment">Motivo: {usuario.motivoSuspensao}</p>}
    <div className="feedback-actions">{usuario.papel !== 'ADMIN' && <button className="secondary" onClick={() => setEditar(!editar)}>{editar ? 'Fechar ações' : 'Gerenciar conta'}</button>}<button className="text-button" onClick={async () => {
      if (historico) { setHistorico(null); return; }
      setErro(''); try { setHistorico((await api(`/admin/usuarios/${usuario.id}`)).historico); } catch (e) { setErro(e.message); }
    }}>Histórico de moderação</button></div>
    {erro && <p className="notice notice-error" role="alert">{erro}</p>}
    {editar && <FormularioAcao opcoes={['ADVERTENCIA', 'SUSPENSAO_TEMPORARIA', 'SUSPENSAO_PERMANENTE', ...(usuario.statusConta === 'ATIVA' ? [] : ['REATIVACAO'])]} path={`/admin/usuarios/${usuario.id}/acao`} salvo={salvo} />}
    {historico && <div className="admin-history"><h4>Últimas decisões</h4>{historico.length === 0 ? <p className="muted">Nenhuma decisão registrada.</p> : historico.map(item => <div key={item.id}><strong>{nomesAcoes[item.tipo] || item.tipo.replaceAll('_', ' ')}</strong><p className="review-comment">{item.motivo}</p><p className="muted">{item.administrador.nome} · {new Date(item.createdAt).toLocaleString('pt-BR')}{item.denunciaId ? ` · Denúncia #${item.denunciaId}` : ''}</p></div>)}</div>}
  </article>;
}

export default function Administracao({ atualizado }) {
  const [aba, setAba] = useState('denuncias');
  const [status, setStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [revisao, setRevisao] = useState(0);
  const [estado, setEstado] = useState({ dados: null, erro: '', carregando: true });
  const [mensagem, setMensagem] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ pagina: String(pagina), ...(status ? { status } : {}), ...(aba === 'usuarios' && busca ? { busca } : {}) });
    setEstado({ dados: null, erro: '', carregando: true });
    api(`/admin/${aba}?${query}`, { signal: controller.signal }).then(dados => {
      if (!controller.signal.aborted) setEstado({ dados, erro: '', carregando: false });
    }).catch(e => { if (!controller.signal.aborted) setEstado({ dados: null, erro: e.message, carregando: false }); });
    return () => controller.abort();
  }, [aba, status, busca, pagina, revisao]);
  function salvo(texto) { setMensagem(texto); setRevisao(n => n + 1); atualizado(); }
  const filtros = aba === 'usuarios' ? ['ATIVA', 'SUSPENSA_TEMPORARIA', 'SUSPENSA_PERMANENTE'] : ['ABERTA', 'EM_ANALISE', 'RESOLVIDA', 'IMPROCEDENTE'];
  return <section className="admin-page"><p className="eyebrow">Acesso administrativo</p><h2>Administração</h2>
    <nav className="tabs" aria-label="Áreas administrativas">{[['denuncias', 'Denúncias'], ['usuarios', 'Usuários']].map(([id, nome]) => <button key={id} className={aba === id ? 'active' : 'secondary'} onClick={() => { setAba(id); setStatus(''); setPagina(1); setMensagem(''); }}>{nome}</button>)}</nav>
    <form className="admin-filters" onSubmit={e => { e.preventDefault(); setBusca(String(new FormData(e.currentTarget).get('busca') || '').trim()); setPagina(1); }}>
      {aba === 'usuarios' && <label>Buscar por nome ou e-mail<input name="busca" maxLength={100} defaultValue={busca} /></label>}
      <label>Status<select value={status} onChange={e => { setStatus(e.target.value); setPagina(1); }}><option value="">Todos</option>{filtros.map(item => <option key={item} value={item}>{nomesStatus[item]}</option>)}</select></label>
      {aba === 'usuarios' && <button>Buscar</button>}
    </form>
    {mensagem && <p className="notice" role="status">{mensagem}</p>}
    {estado.carregando && <p role="status">Carregando…</p>}
    {estado.erro && <><p className="notice notice-error" role="alert">{estado.erro}</p><button className="secondary" onClick={() => setRevisao(n => n + 1)}>Tentar novamente</button></>}
    {estado.dados?.quantidade === 0 && <p className="empty">Nenhum registro encontrado.</p>}
    <div className="list">{aba === 'usuarios' ? estado.dados?.usuarios?.map(usuario => <UsuarioAdmin key={usuario.id} usuario={usuario} salvo={salvo} />) : estado.dados?.denuncias?.map(item => <article className="admin-card" key={item.id}>
      <div className="admin-card-heading"><h3>Denúncia #{item.id}</h3><span className="badge">{nomesStatus[item.status]}</span></div>
      <p><strong>{item.denunciante.nome}</strong> denunciou <strong>{item.denunciado.nome}</strong></p><p className="muted">Reserva #{item.reserva.id} · {item.reserva.ferramenta.titulo} · {new Date(item.createdAt).toLocaleString('pt-BR')}</p>
      <strong>{motivosDenuncia.find(([id]) => id === item.motivo)?.[1]}</strong><p className="review-comment">{item.descricao}</p>
      <p className="muted">Situação da conta denunciada: {nomesStatus[item.denunciado.statusConta]}</p>
      {item.resolucaoMotivo && <p className="review-comment">Última decisão: {item.resolucaoMotivo}</p>}
      {['ABERTA', 'EM_ANALISE'].includes(item.status) && <FormularioAcao opcoes={[...(item.status === 'ABERTA' ? ['INICIAR_ANALISE'] : []), 'ADVERTENCIA', 'SUSPENSAO_TEMPORARIA', 'SUSPENSAO_PERMANENTE', 'RESOLVER', 'IMPROCEDENTE']} path={`/admin/denuncias/${item.id}/decisao`} salvo={salvo} />}
    </article>)}</div>
    {estado.dados?.totalPaginas > 1 && <div className="review-pagination"><button className="secondary" disabled={pagina <= 1} onClick={() => setPagina(n => n - 1)}>Anterior</button><span>Página {pagina} de {estado.dados.totalPaginas}</span><button className="secondary" disabled={pagina >= estado.dados.totalPaginas} onClick={() => setPagina(n => n + 1)}>Próxima</button></div>}
  </section>;
}
