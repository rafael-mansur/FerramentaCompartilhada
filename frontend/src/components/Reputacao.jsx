import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import Avatar from './Avatar.jsx';

export function Nota({ resumo, vazio = 'Ainda sem avaliações' }) {
  const quantidade = resumo?.quantidade || 0;
  const media = resumo?.media;
  return <div className="rating-summary" aria-label={quantidade ? `${Number(media).toLocaleString('pt-BR', { minimumFractionDigits: 1 })} de 5 estrelas, ${quantidade} avaliações` : vazio}>
    {quantidade > 0 ? <><span className="rating-display" aria-hidden="true"><span>★★★★★</span><span className="rating-fill" style={{ width: `${Number(media) / 5 * 100}%` }}>★★★★★</span></span><strong>{Number(media).toLocaleString('pt-BR', { minimumFractionDigits: 1 })}</strong><span className="muted">({quantidade} {quantidade === 1 ? 'avaliação' : 'avaliações'})</span></>
      : <><span className="rating-empty" aria-hidden="true">☆☆☆☆☆</span><span className="muted">{vazio}</span></>}
  </div>;
}

function useLista(path) {
  const [pagina, setPagina] = useState(1);
  const [tentativa, setTentativa] = useState(0);
  const [estado, setEstado] = useState({ dados: null, erro: '', carregando: true });
  useEffect(() => {
    const controller = new AbortController();
    setEstado({ dados: null, erro: '', carregando: true });
    api(`${path}?pagina=${pagina}`, { signal: controller.signal }).then((dados) => {
      if (!controller.signal.aborted) setEstado({ dados, erro: '', carregando: false });
    }).catch((e) => { if (!controller.signal.aborted) setEstado({ dados: null, erro: e.message, carregando: false }); });
    return () => controller.abort();
  }, [path, pagina, tentativa]);
  return { ...estado, pagina, setPagina, tentar: () => setTentativa(n => n + 1) };
}

function EstadoLista({ estado }) {
  return estado.carregando ? <p role="status">Carregando…</p> : estado.erro ? <><p className="notice notice-error" role="alert">{estado.erro}</p><button className="secondary" onClick={estado.tentar}>Tentar novamente</button></> : null;
}

function Paginador({ estado }) {
  if (!estado.dados || estado.dados.totalPaginas < 2) return null;
  return <div className="review-pagination"><button className="secondary" disabled={estado.carregando || estado.pagina <= 1} onClick={() => estado.setPagina(n => n - 1)}>Anterior</button><span>Página {estado.pagina} de {estado.dados.totalPaginas}</span><button className="secondary" disabled={estado.carregando || estado.pagina >= estado.dados.totalPaginas} onClick={() => estado.setPagina(n => n + 1)}>Próxima</button></div>;
}

export function Avaliacoes({ usuarioId, ferramentaId }) {
  const estado = useLista(ferramentaId ? `/ferramentas/${ferramentaId}/avaliacoes` : `/usuarios/${usuarioId}/avaliacoes`);
  return <div className="reviews-list"><EstadoLista estado={estado} />
    {estado.dados && <><Nota resumo={estado.dados} />{estado.dados.quantidade === 0 && <p className="muted">As avaliações aparecem depois de reservas concluídas.</p>}
      {estado.dados.avaliacoes.map(item => <article className="review-item" key={item.id}>
        <div className="review-author"><Avatar nome={item.avaliador.nome} fotoUrl={item.avaliador.fotoUrl} tamanho="small" /><strong>{item.avaliador.nome}</strong><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString('pt-BR')}</time></div>
        <Nota resumo={{ media: item.nota, quantidade: 1 }} />
        {item.comentario && <p className="review-comment">{item.comentario}</p>}
      </article>)}<Paginador estado={estado} /></>}
  </div>;
}

export const motivosDenuncia = [
  ['FERRAMENTA_NAO_DEVOLVIDA', 'Ferramenta não devolvida'],
  ['ANUNCIO_DIVERGENTE', 'Anúncio diferente do combinado'],
  ['COBRANCA_INDEVIDA', 'Cobrança indevida'],
  ['COMPORTAMENTO_INADEQUADO', 'Comportamento inadequado'],
  ['OUTRO', 'Outro motivo'],
];
const statusDenuncia = { ABERTA: 'Aberta · aguardando análise', EM_ANALISE: 'Em análise', RESOLVIDA: 'Resolvida', IMPROCEDENTE: 'Improcedente' };

export function MinhasDenuncias() {
  const estado = useLista('/denuncias/minhas');
  return <div><p className="muted">Aqui você acompanha as denúncias que registrou. Elas são privadas e não alteram automaticamente a nota de ninguém.</p><EstadoLista estado={estado} />
    {estado.dados?.quantidade === 0 && <p className="empty">Você ainda não registrou denúncias.</p>}
    {estado.dados?.denuncias.map(item => <article className="review-item" key={item.id}>
      <span className="badge">{statusDenuncia[item.status]}</span><h4>Registro #{item.id} · {item.denunciado.nome}</h4>
      <p className="muted">Reserva #{item.reserva.id} · {item.reserva.ferramenta.titulo} · {new Date(item.createdAt).toLocaleDateString('pt-BR')}</p>
      <strong>{motivosDenuncia.find(([id]) => id === item.motivo)?.[1]}</strong><p className="review-comment">{item.descricao}</p>
      {item.resolucaoMotivo && <p className="notice">Decisão da administração: {item.resolucaoMotivo}</p>}
    </article>)}<Paginador estado={estado} />
  </div>;
}

export function InteracoesReserva({ reserva, usuarioId, atualizado }) {
  const [acao, setAcao] = useState('');
  const [nota, setNota] = useState(0);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const solicitante = Number(usuarioId) === reserva.solicitanteId;
  const outroNome = solicitante ? reserva.ferramenta.proprietario.nome : reserva.solicitante.nome;
  const avaliacaoUsuario = reserva.avaliacoesUsuarios?.[0];
  const denuncia = reserva.denuncias?.[0];
  function abrir(tipo) { setAcao(tipo); setNota(0); setErro(''); }
  return <div className="reservation-feedback">
    <div className="feedback-actions">
      {reserva.status === 'CONCLUIDA' && <>
        {avaliacaoUsuario ? <span className="muted">Participante avaliado: {avaliacaoUsuario.nota} ★</span> : <button type="button" className="secondary" disabled={ocupado} onClick={() => abrir('avaliacao-usuario')}>Avaliar participante</button>}
        {solicitante && (reserva.avaliacaoAnuncio ? <span className="muted">Anúncio avaliado: {reserva.avaliacaoAnuncio.nota} ★</span> : <button type="button" className="secondary" disabled={ocupado} onClick={() => abrir('avaliacao-anuncio')}>Avaliar anúncio</button>)}
      </>}
      {denuncia ? <span className="muted">Denúncia registrada · veja em Meu perfil</span> : <button type="button" className="text-button" disabled={ocupado} onClick={() => abrir('denuncia')}>Denunciar usuário</button>}
    </div>
    {acao && <form className="feedback-form" key={acao} onSubmit={async (e) => {
      e.preventDefault(); setErro('');
      if (acao !== 'denuncia' && !nota) { setErro('Escolha uma nota de 1 a 5 estrelas.'); return; }
      setOcupado(true);
      const campos = Object.fromEntries(new FormData(e.currentTarget));
      const body = acao === 'denuncia' ? campos : { nota, comentario: campos.comentario };
      try {
        await api(`/reservas/${reserva.id}/${acao}`, { method: 'POST', body });
        setAcao(''); atualizado(acao === 'denuncia' ? 'Denúncia registrada e aguardando análise. Acompanhe em Meu perfil.' : 'Avaliação enviada. Obrigado por compartilhar sua experiência.');
      } catch (e) { setErro(e.message); }
      finally { setOcupado(false); }
    }}>
      <h4>{acao === 'denuncia' ? `Denunciar ${outroNome}` : acao === 'avaliacao-anuncio' ? `Avaliar ${reserva.ferramenta.titulo}` : `Avaliar ${outroNome}`}</h4>
      <fieldset disabled={ocupado}>
        {acao === 'denuncia' ? <>
          <p className="muted">Relate o que aconteceu nesta reserva. O registro é privado e não gera punição automática.</p>
          <label>Motivo<select name="motivo" required defaultValue=""><option value="" disabled>Selecione o motivo</option>{motivosDenuncia.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}</select></label>
          <label>Descreva o ocorrido<textarea name="descricao" required minLength={10} maxLength={2000} rows={4} /></label>
        </> : <>
          <div className="star-choice" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">{[1, 2, 3, 4, 5].map(valor => <label key={valor}><input type="radio" name="nota" value={valor} checked={nota === valor} onChange={() => setNota(valor)} aria-label={`${valor} ${valor === 1 ? 'estrela' : 'estrelas'}`} /><span className={valor <= nota ? 'selected' : ''} aria-hidden="true">★</span></label>)}</div>
          <p className="muted">{nota ? `${nota} de 5 estrelas` : 'Escolha sua nota'}. Depois de enviada, a avaliação não poderá ser alterada.</p>
          <label>Comentário (opcional)<textarea name="comentario" maxLength={500} rows={3} placeholder="Conte como foi sua experiência, sem incluir dados pessoais." /></label>
        </>}
        {erro && <p className="notice notice-error" role="alert">{erro}</p>}
        <div className="feedback-actions"><button type="submit">{ocupado ? 'Enviando…' : acao === 'denuncia' ? 'Registrar denúncia' : 'Enviar avaliação'}</button><button type="button" className="secondary" onClick={() => setAcao('')}>Cancelar</button></div>
      </fieldset>
    </form>}
  </div>;
}
