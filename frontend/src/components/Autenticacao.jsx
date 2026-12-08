import { useState } from 'react';
import { api } from '../services/api.js';
import { Aviso } from './Marketplace.jsx';

export default function Autenticacao({ entrou, aviso }) {
  const [cadastro, setCadastro] = useState(false);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  return <main className="auth-layout">
    <section className="auth-intro">
      <p className="eyebrow">Ferramentas que aproximam vizinhos</p>
      <h1>Compartilhe mais.<br /><span>Compre menos.</span></h1>
      <p className="lead">Encontre a ferramenta para o seu próximo projeto ou coloque a sua para ajudar alguém da comunidade.</p>
      <div className="auth-benefits"><p>Alugue por diária ou empreste gratuitamente.</p><p>Organize seus anúncios e acompanhe suas reservas.</p></div>
    </section>
    <section className="auth-card" aria-labelledby="auth-title">
      <p className="eyebrow">Sua comunidade começa aqui</p>
      <h2 id="auth-title">{cadastro ? 'Crie sua conta' : 'Bem-vindo de volta'}</h2>
      <p className="muted">{cadastro ? 'Preencha seus dados para começar a compartilhar.' : 'Entre na sua conta para acessar as ferramentas.'}</p>
      {aviso && <p className="notice notice-error" role="alert">{aviso}</p>}
      <form key={String(cadastro)} className="auth-form" onSubmit={async (e) => {
        e.preventDefault(); setErro(''); setOcupado(true);
        const body = Object.fromEntries(new FormData(e.currentTarget));
        try { entrou(await api(cadastro ? '/auth/cadastro' : '/auth/login', { method: 'POST', body })); }
        catch (e) { setErro(e.message); }
        finally { setOcupado(false); }
      }}>
        <fieldset disabled={ocupado}>
          {cadastro && <label>Nome<input name="nome" autoComplete="name" required minLength={2} maxLength={100} placeholder="Como você se chama?" /></label>}
          <label>E-mail<input name="email" type="email" autoComplete="username" required maxLength={254} placeholder="voce@exemplo.com" autoCapitalize="none" /></label>
          {cadastro && <label>Telefone com DDD<input name="telefone" type="tel" autoComplete="tel" required maxLength={30} placeholder="(11) 90000-0000" /></label>}
          <label>Senha<input name="senha" type={mostrarSenha ? 'text' : 'password'} autoComplete={cadastro ? 'new-password' : 'current-password'} required minLength={cadastro ? 8 : 1} maxLength={cadastro ? 100 : 128} aria-describedby={cadastro ? 'senha-ajuda' : undefined} /></label>
          {cadastro && <p id="senha-ajuda" className="muted">Mínimo de 8 caracteres.</p>}
          <label className="show-password"><input type="checkbox" checked={mostrarSenha} onChange={(e) => setMostrarSenha(e.target.checked)} />Mostrar senha</label>
          <Aviso erro={erro} />
          <button type="submit">{ocupado ? 'Aguarde…' : cadastro ? 'Criar conta' : 'Entrar'}</button>
        </fieldset>
      </form>
      <p className="auth-switch">{cadastro ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}<button type="button" className="text-button" disabled={ocupado} onClick={() => { setCadastro(!cadastro); setErro(''); setMostrarSenha(false); }}>{cadastro ? 'Entrar' : 'Cadastre-se'}</button></p>
    </section>
  </main>;
}
