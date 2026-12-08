import { useEffect, useRef, useState } from 'react';
import { api } from './services/api.js';
import Autenticacao from './components/Autenticacao.jsx';
import { Aviso, Catalogo, Detalhes, FormularioFerramenta, MeusAnuncios, Reservas } from './components/Marketplace.jsx';

export default function App() {
  const [tentativa, setTentativa] = useState(0);
  const geracaoSessao = useRef(0);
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

  useEffect(() => {
    const controller = new AbortController();
    const geracao = geracaoSessao.current;
    api('/auth/eu', { signal: controller.signal })
      .then(async (conta) => {
        const grupos = await api('/categorias', { signal: controller.signal });
        if (controller.signal.aborted || geracao !== geracaoSessao.current) return;
        setUsuario(conta); setCategorias(grupos); setErro('');
      }).catch((e) => { if (!controller.signal.aborted && geracao === geracaoSessao.current) {
        if (e.status === 401) { setUsuario(null); setErro(''); }
        else setErro(e.message);
      } }).finally(() => { if (!controller.signal.aborted && geracao === geracaoSessao.current) setVerificando(false); });
    return () => controller.abort();
  }, [tentativa]);

  useEffect(() => {
    const encerrar = () => { geracaoSessao.current += 1; setVerificando(false); setUsuario(null); setCategorias([]); setPagina('catalogo'); setSelecionado(null); setMensagem(''); setErro(''); };
    window.addEventListener('sessao-encerrada', encerrar);
    return () => window.removeEventListener('sessao-encerrada', encerrar);
  }, []);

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
        {usuario && <div className="account-menu"><span>Olá, <strong>{usuario.nome}</strong></span><button className="secondary" disabled={saindo} onClick={async () => {
          setSaindo(true); setErro('');
          try { await api('/auth/logout', { method: 'POST' }); geracaoSessao.current += 1; setVerificando(false); setUsuario(null); setCategorias([]); navegar('catalogo'); }
          catch (e) { setErro(e.message); }
          finally { setSaindo(false); }
        }}>{saindo ? 'Saindo…' : 'Sair'}</button></div>}
      </header>

      {verificando ? <main className="auth-pending"><p role="status">Verificando sua sessão…</p></main>
        : !usuario ? <>{erro ? <main className="auth-pending"><Aviso erro={erro} /><button onClick={() => { setVerificando(true); setTentativa((n) => n + 1); }}>Tentar novamente</button></main>
          : <Autenticacao entrou={(conta) => { geracaoSessao.current += 1; setUsuario(conta); setVerificando(true); navegar('catalogo'); setTentativa((n) => n + 1); }} />}</>
        : <main>
        <section className="intro" aria-labelledby="intro-title">
          <p className="eyebrow">Ferramentas que aproximam vizinhos</p>
          <h1 id="intro-title">Compartilhe mais.<br /><span>Compre menos.</span></h1>
          <p className="lead">Uma ferramenta parada pode dar vida ao próximo projeto de alguém.
            Alugue por diária ou empreste gratuitamente no mesmo dia, com aprovação do proprietário.</p>
        </section>

        <nav className="tabs" aria-label="Navegação principal">
          {[['catalogo', 'Catálogo'], ['anunciar', 'Anunciar'], ['proprietario', 'Meus anúncios'], ['recebidas', 'Solicitações recebidas'], ['reservas', 'Minhas reservas']].map(([id, nome]) =>
            <button key={id} className={pagina === id ? 'active' : 'secondary'} aria-current={pagina === id ? 'page' : undefined} disabled={!usuarioId && id !== 'catalogo'} onClick={() => navegar(id)}>{nome}</button>)}
        </nav>
        <Aviso erro={erro} mensagem={mensagem} />
        {erro && <button className="secondary back" onClick={() => { setTentativa((n) => n + 1); setRevisao((n) => n + 1); }}>Tentar novamente</button>}
        <div className="workspace" key={`${pagina}-${usuarioId}-${selecionado?.id || selecionado || ''}`}>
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
