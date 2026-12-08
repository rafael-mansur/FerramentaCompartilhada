import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api.js';
import { Aviso } from './Marketplace.jsx';
import Avatar from './Avatar.jsx';
import { Nota, Avaliacoes, MinhasDenuncias } from './Reputacao.jsx';

export default function Perfil({ usuarioId, atualizado }) {
  const [perfil, setPerfil] = useState(null);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setErro('');
    api('/perfil', { signal: controller.signal }).then((dados) => {
      if (!controller.signal.aborted) setPerfil(dados);
    }).catch((e) => { if (!controller.signal.aborted) setErro(e.message); });
    return () => controller.abort();
  }, [usuarioId, tentativa]);
  if (!perfil) return <section><h2>Meu perfil</h2>{erro ? <><Aviso erro={erro} /><button className="secondary" onClick={() => setTentativa((n) => n + 1)}>Tentar novamente</button></> : <p role="status">Carregando seu perfil…</p>}</section>;
  return <EditorPerfil inicial={perfil} atualizado={atualizado} />;
}

function EditorPerfil({ inicial, atualizado }) {
  const [perfil, setPerfil] = useState(inicial);
  const [dados, setDados] = useState({ nome: inicial.nome, email: inicial.email, telefone: inicial.telefone || '' });
  const [arquivo, setArquivo] = useState(null);
  const [previa, setPrevia] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const inputFoto = useRef(null);
  const formDados = useRef(null);
  const mudouEmail = dados.email.trim().toLowerCase() !== perfil.email;

  useEffect(() => {
    if (!arquivo) { setPrevia(''); return; }
    const url = URL.createObjectURL(arquivo);
    setPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [arquivo]);

  function descartarFoto() {
    setArquivo(null);
    if (inputFoto.current) inputFoto.current.value = '';
  }

  async function salvar(acao, path, opcoes, texto) {
    setOcupado(acao); setErro(''); setMensagem('');
    try {
      const conta = await api(path, opcoes);
      setPerfil(conta); atualizado(conta); setMensagem(texto);
      return conta;
    } catch (e) { setErro(e.message); return null; }
    finally { setOcupado(''); }
  }

  return <section className="profile-page" aria-labelledby="perfil-title">
    <div className="section-heading"><div><p className="eyebrow">Sua conta</p><h2 id="perfil-title">Meu perfil</h2></div><p className="muted">Gerencie seus dados e sua presença na comunidade.</p></div>
    <Aviso erro={erro} mensagem={mensagem} />
    <div className="profile-layout">
      <aside className="profile-summary">
        <Avatar nome={perfil.nome} fotoUrl={previa || perfil.fotoUrl} tamanho="large" />
        <h3>{perfil.nome}</h3>
        <p className="muted">Na comunidade desde {new Date(perfil.createdAt).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</p>
        <form className="profile-photo" onSubmit={async (e) => {
          e.preventDefault();
          if (!arquivo) return;
          const body = new FormData(); body.append('foto', arquivo);
          if (await salvar('foto', '/perfil/foto', { method: 'PUT', body }, 'Foto de perfil atualizada.')) descartarFoto();
        }}>
          <fieldset disabled={!!ocupado}>
            <label>Foto de perfil<input ref={inputFoto} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => {
              const escolhido = e.target.files?.[0]; setErro(''); setMensagem('');
              if (escolhido && (!['image/jpeg', 'image/png', 'image/webp'].includes(escolhido.type) || escolhido.size > 5 * 1024 * 1024)) {
                setErro('Escolha uma foto JPG, PNG ou WebP de até 5 MB.'); descartarFoto(); return;
              }
              setArquivo(escolhido || null);
            }} /></label>
            <p className="muted">JPG, PNG ou WebP de até 5 MB.</p>
            {arquivo && <><button type="submit">{ocupado === 'foto' ? 'Salvando…' : 'Salvar foto'}</button><button type="button" className="secondary" onClick={descartarFoto}>Cancelar escolha</button></>}
            {perfil.fotoUrl && <button type="button" className="text-button" onClick={async () => {
              if (await salvar('remover-foto', '/perfil/foto', { method: 'DELETE' }, 'Foto removida. Suas iniciais serão exibidas.')) descartarFoto();
            }}>Remover foto</button>}
          </fieldset>
        </form>
        <div className="profile-rating" aria-label="Avaliação recebida">
          <Nota resumo={perfil.avaliacao} />
          <a href="#avaliacoes-recebidas">Ver avaliações recebidas</a>
          <p className="muted">{perfil.denuncias?.quantidade || 0} denúncias enviadas · {perfil.denuncias?.abertas || 0} em aberto</p>
          <a href="#minhas-denuncias">Acompanhar minhas denúncias</a>
        </div>
      </aside>

      <div className="profile-forms">
        <section className="profile-panel"><h3>Dados pessoais</h3><p className="muted">Seu e-mail e telefone ficam visíveis apenas para você nesta tela.</p>
          <form ref={formDados} onSubmit={async (e) => {
            e.preventDefault();
            const body = { ...dados, ...(mudouEmail ? { senhaAtual: new FormData(e.currentTarget).get('senhaAtual') } : {}) };
            const conta = await salvar('dados', '/perfil', { method: 'PUT', body }, mudouEmail ? 'Dados atualizados. Use o novo e-mail no próximo login.' : 'Seus dados foram atualizados.');
            if (conta) { setDados({ nome: conta.nome, email: conta.email, telefone: conta.telefone || '' }); formDados.current?.reset(); }
          }}>
            <fieldset disabled={!!ocupado}>
              <label>Nome<input name="nome" autoComplete="name" required minLength={2} maxLength={100} value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} /></label>
              <label>E-mail<input name="email" type="email" autoComplete="email" autoCapitalize="none" required maxLength={254} value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} /></label>
              <label>Telefone com DDD<input name="telefone" type="tel" autoComplete="tel" required maxLength={30} value={dados.telefone} onChange={(e) => setDados({ ...dados, telefone: e.target.value })} /></label>
              {mudouEmail && <label>Senha atual para confirmar o novo e-mail<input name="senhaAtual" type="password" autoComplete="current-password" required maxLength={128} /></label>}
              {mudouEmail && <p className="muted">Ao alterar o e-mail, as outras sessões da sua conta serão encerradas.</p>}
              <div className="profile-actions"><button type="submit">{ocupado === 'dados' ? 'Salvando…' : 'Salvar alterações'}</button><button type="button" className="secondary" onClick={() => {
                setDados({ nome: perfil.nome, email: perfil.email, telefone: perfil.telefone || '' }); formDados.current?.reset(); setErro(''); setMensagem('');
              }}>Cancelar alterações</button></div>
            </fieldset>
          </form>
        </section>

        <section className="profile-panel"><h3>Alterar senha</h3><p className="muted">Confirme sua senha atual para escolher uma nova.</p>
          <form onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const body = Object.fromEntries(new FormData(form));
            if (await salvar('senha', '/perfil/senha', { method: 'PUT', body }, 'Senha alterada. As outras sessões foram encerradas.')) form.reset();
          }}>
            <fieldset disabled={!!ocupado}>
              <label>Senha atual<input name="senhaAtual" type="password" autoComplete="current-password" required maxLength={128} /></label>
              <label>Nova senha<input name="senhaNova" type="password" autoComplete="new-password" required minLength={8} maxLength={100} aria-describedby="perfil-senha-ajuda" /></label>
              <p className="muted" id="perfil-senha-ajuda">Mínimo de 8 caracteres.</p>
              <label>Confirmar nova senha<input name="confirmacaoSenha" type="password" autoComplete="new-password" required minLength={8} maxLength={100} /></label>
              <button type="submit">{ocupado === 'senha' ? 'Alterando…' : 'Alterar senha'}</button>
            </fieldset>
          </form>
        </section>
        <section className="profile-panel" id="avaliacoes-recebidas"><h3>Avaliações recebidas</h3><Avaliacoes usuarioId={perfil.id} /></section>
        <section className="profile-panel" id="minhas-denuncias"><h3>Minhas denúncias</h3><MinhasDenuncias /></section>
      </div>
    </div>
  </section>;
}
