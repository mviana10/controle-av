import { useState } from 'react';
import { api } from '../api/client';
import { salvarSessao } from '../auth';

export default function Login() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [entrando, setEntrando] = useState(false);

  async function entrar(event: React.FormEvent) {
    event.preventDefault();
    setErro('');
    setEntrando(true);
    try {
      const sessao = await api.login({ login, senha });
      salvarSessao(sessao);
      window.location.href = '/';
    } catch (error: any) {
      setErro(error.message);
    } finally {
      setEntrando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand login-brand">
          <div className="logo">AV</div>
          <div><div className="name">CONTROLE AV</div><div className="sub">SESC - CASA VERDE</div></div>
        </div>
        <div className="login-heading"><span>Acesso ao sistema</span><h1>Entrar</h1><p>Informe suas credenciais para operar o controle de equipamentos.</p></div>
        {erro && <div className="error">{erro}</div>}
        <form onSubmit={entrar}>
          <div className="field"><label>Login</label><input required value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" /></div>
          <div className="field"><label>Senha</label><input required type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" /></div>
          <button className="btn btn-primary login-submit" type="submit" disabled={entrando}>{entrando ? 'Entrando...' : 'Entrar no sistema'}</button>
        </form>
        <div className="login-hint">Acesso inicial: admin / admin123</div>
      </section>
    </main>
  );
}
