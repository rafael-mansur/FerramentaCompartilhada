import { useEffect, useRef, useState } from 'react';
import { api } from './services/api.js';
import Autenticacao from './components/Autenticacao.jsx';
import Perfil from './components/Perfil.jsx';
import Avatar from './components/Avatar.jsx';
import Administracao from './components/Administracao.jsx';
import Notificacoes from './components/Notificacoes.jsx';
import { Aviso, Catalogo, Detalhes, FormularioFerramenta, MeusAnuncios, Reservas } from './components/Marketplace.jsx';

export default function App() {
  const [tentativa, setTentativa] = useState(0);
  const geracaoSessao = useRef(0);
  const geracaoAtual = geracaoSessao.current;
  const [usuario, setUsuario] = useState(null);
  const [verificando, setVerificando] = useState(true);
  const [saindo, setSaindo] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const usuarioId = usuario?.id;
  const [pagina, setPagina] = useState('catalogo');
  const [selecionado, setSelecionado] = useState(null);
  const [revisao, setRevisao] = useState(0);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [avisoSessao, setAvisoSessao] = useState('');
  const [naoLidas, setNaoLidas] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const geracao = geracaoSessao.current;
    api('/auth/eu', { signal: controller.signal })
      .then(async (conta) => {
        const grupos = await api('/categorias', { signal: controller.signal });
        if (controller.signal.aborted || geracao !== geracaoSessao.current) return;
        setUsuario(conta); setCategorias(grupos); setErro('');
      }).catch((e) => { if (!controller.signal.aborted && geracao === geracaoSessao.current) {
        if (e.status === 401 || e.codigo === 'CONTA_SUSPENSA') { setUsuario(null); setErro(''); if (e.codigo === 'CONTA_SUSPENSA') setAvisoSessao(e.message); }
        else setErro(e.message);
      } }).finally(() => { if (!controller.signal.aborted && geracao === geracaoSessao.current) setVerificando(false); });
    return () => controller.abort();
  }, [tentativa]);

  useEffect(() => {
    const encerrar = (evento) => { geracaoSessao.current += 1; setVerificando(false); setUsuario(null); setCategorias([]); setNaoLidas(0); setPagina('catalogo'); setSelecionado(null); setMensagem(''); setErro(''); setAvisoSessao(evento.detail?.mensagem || 'Entre novamente para continuar.'); };
    window.addEventListener('sessao-encerrada', encerrar);
    return () => window.removeEventListener('sessao-encerrada', encerrar);
  }, []);

  useEffect(() => {
    if (!usuarioId) return;
    const controller = new AbortController();
    const geracao = geracaoSessao.current;
    let consultando = false;
    async function consultar() {
      if (consultando) return;
      consultando = true;
      try { const dados = await api('/notificacoes/resumo', { signal: controller.signal }); if (!controller.signal.aborted && geracao === geracaoSessao.current) setNaoLidas(dados.naoLidas); }
      catch { /* A aba de notificações oferece tentativa manual em caso de erro. */ }
      finally { consultando = false; }
    }
    consultar();
    const timer = setInterval(consultar, 30000);
    window.addEventListener('focus', consultar);
    return () => { controller.abort(); clearInterval(timer); window.removeEventListener('focus', consultar); };
  }, [usuarioId, revisao, geracaoAtual]);

  function navegar(destino) { setPagina(destino); setSelecionado(null); setMensagem(''); }
  function atualizado(texto, destino) {
    setMensagem(texto); setRevisao((n) => n + 1);
    if (destino) setPagina(destino);
  }

  return (
    <div className="page">
      <header className="header">
        <a className="brand" href="/" aria-label="FerramentaCompartilhada — início">
          <span className="brand-mark" aria-hidden="true">FC</span>
          <span>Ferramenta<span className="brand-accent">Compartilhada</span></span>
        </a>
        {usuario && <div className="account-menu"><button className="account-identity" onClick={() => navegar('perfil')} aria-label={`Meu perfil: ${usuario.nome}`}><Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} tamanho="small" /><span>Olá, <strong>{usuario.nome}</strong></span></button><button className="secondary" disabled={saindo} onClick={async () => {
          setSaindo(true); setErro('');
          try { await api('/auth/logout', { method: 'POST' }); geracaoSessao.current += 1; setVerificando(false); setUsuario(null); setCategorias([]); setNaoLidas(0); setAvisoSessao(''); navegar('catalogo'); }
          catch (e) { setErro(e.message); }
          finally { setSaindo(false); }
        }}>{saindo ? 'Saindo…' : 'Sair'}</button></div>}
      </header>

      {verificando ? <main className="auth-pending"><p role="status">Verificando sua sessão…</p></main>
        : !usuario ? <>{erro ? <main className="auth-pending"><Aviso erro={erro} /><button onClick={() => { setVerificando(true); setTentativa((n) => n + 1); }}>Tentar novamente</button></main>
          : <Autenticacao aviso={avisoSessao} entrou={(conta) => { geracaoSessao.current += 1; setUsuario(conta); setAvisoSessao(''); setVerificando(true); navegar(conta.papel === 'ADMIN' ? 'administracao' : 'catalogo'); setTentativa((n) => n + 1); }} />}</>
        : <main>
        {!['perfil', 'notificacoes', 'administracao'].includes(pagina) && <section className="intro" aria-labelledby="intro-title">
          <p className="eyebrow">Ferramentas que aproximam vizinhos</p>
          <h1 id="intro-title">Compartilhe mais.<br /><span>Compre menos.</span></h1>
          <p className="lead">Uma ferramenta parada pode dar vida ao próximo projeto de alguém.
            Alugue por diária ou empreste gratuitamente no mesmo dia, com aprovação do proprietário.</p>
        </section>}

        <nav className="tabs" aria-label="Navegação principal">
          {[['catalogo', 'Catálogo'], ['anunciar', 'Anunciar'], ['proprietario', 'Meus anúncios'], ['recebidas', 'Solicitações recebidas'], ['reservas', 'Minhas reservas'], ['perfil', 'Meu perfil'], ['notificacoes', `Notificações${naoLidas ? ` (${naoLidas})` : ''}`], ...(usuario.papel === 'ADMIN' ? [['administracao', 'Administração']] : [])].map(([id, nome]) =>
            <button key={id} className={pagina === id ? 'active' : 'secondary'} aria-current={pagina === id ? 'page' : undefined} disabled={!usuarioId && id !== 'catalogo'} onClick={() => navegar(id)}>{nome}</button>)}
        </nav>
        <Aviso erro={erro} mensagem={mensagem} />
        {erro && <button className="secondary back" onClick={() => { setTentativa((n) => n + 1); setRevisao((n) => n + 1); }}>Tentar novamente</button>}
        <div className="workspace" key={`${pagina}-${usuarioId}-${selecionado?.id || selecionado || ''}`}>
          {pagina === 'notificacoes' && <Notificacoes atualizado={() => setRevisao(n => n + 1)} />}
          {pagina === 'administracao' && usuario.papel === 'ADMIN' && <Administracao atualizado={() => setRevisao(n => n + 1)} />}
          {pagina === 'perfil' && <Perfil usuarioId={usuarioId} atualizado={(conta) => {
            if (geracaoAtual !== geracaoSessao.current) return;
            geracaoSessao.current += 1; setUsuario(conta); setRevisao((n) => n + 1);
          }} />}
          {pagina === 'catalogo' && <Catalogo categorias={categorias} revisao={revisao} abrir={(id) => { setSelecionado(id); setPagina('detalhes'); setMensagem(''); }} />}
          {pagina === 'detalhes' && <><button className="secondary back" onClick={() => navegar('catalogo')}>Voltar ao catálogo</button><Detalhes id={selecionado} usuarioId={usuarioId} revisao={revisao} atualizado={atualizado} /></>}
          {pagina === 'anunciar' && <FormularioFerramenta categorias={categorias} item={selecionado} salvo={(texto) => { setTentativa((n) => n + 1); atualizado(texto, 'proprietario'); }} />}
          {pagina === 'proprietario' && <MeusAnuncios usuarioId={usuarioId} revisao={revisao} atualizado={atualizado} editar={(item) => { setSelecionado(item); setPagina('anunciar'); setMensagem(''); }} />}
          {['recebidas', 'reservas'].includes(pagina) && <Reservas recebidas={pagina === 'recebidas'} usuarioId={usuarioId} revisao={revisao} atualizado={atualizado} />}
        </div>
      </main>}
      <footer>FerramentaCompartilhada · Compartilhe mais. Compre menos.</footer>
    </div>
  );
}
