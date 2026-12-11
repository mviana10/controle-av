import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { encerrarSessao, obterSessao } from '../auth';

export default function Configuracoes() {
  const sessao = obterSessao();
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [form, setForm] = useState({ nome: '', login: '', senha: '', perfil: 'tecnico' });
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [aba, setAba] = useState<'usuarios' | 'tipos'>('usuarios');
  const [tipos, setTipos] = useState<any[]>([]);
  const [tipoForm, setTipoForm] = useState('');
  const [tipoEditandoId, setTipoEditandoId] = useState<number | null>(null);

  function carregar() { api.listarUsuarios().then(setUsuarios).catch((e) => setErro(e.message)); }
  function carregarTipos() { api.listarTiposProgramacao().then(setTipos).catch((e) => setErro(e.message)); }
  useEffect(() => { carregar(); carregarTipos(); }, []);

  async function salvar(event: React.FormEvent) {
    event.preventDefault(); setErro(''); setMsg('');
    try {
      if (editandoId) { await api.atualizarUsuario(editandoId, form); setMsg('Usuário atualizado com sucesso.'); }
      else { await api.criarUsuario(form); setMsg('Usuário criado com sucesso.'); }
      setForm({ nome: '', login: '', senha: '', perfil: 'tecnico' }); setEditandoId(null); carregar();
    }
    catch (e: any) { setErro(e.message); }
  }

  function editar(usuario: any) {
    setEditandoId(usuario.id);
    setForm({ nome: usuario.nome, login: usuario.login, senha: '', perfil: usuario.perfil });
    setMsg(''); setErro('');
  }

  async function salvarTipo(event: React.FormEvent) {
    event.preventDefault(); setErro(''); setMsg('');
    try {
      if (tipoEditandoId) { await api.atualizarTipoProgramacao(tipoEditandoId, tipoForm); setMsg('Tipo de programação atualizado com sucesso.'); }
      else { await api.criarTipoProgramacao(tipoForm); setMsg('Tipo de programação criado com sucesso.'); }
      setTipoForm(''); setTipoEditandoId(null); carregarTipos();
    } catch (e: any) { setErro(e.message); }
  }

  function editarTipo(tipo: any) {
    setTipoEditandoId(tipo.id); setTipoForm(tipo.nome); setMsg(''); setErro('');
  }

  return <div>
    <div className="topbar"><div><h1>Configurações</h1><div className="crumbs">Usuários e acessos do sistema</div></div><button className="btn btn-ghost" onClick={() => { encerrarSessao(); window.location.href = '/login'; }}>Sair</button></div>
    {erro && <div className="error">{erro}</div>}{msg && <div className="success-msg">{msg}</div>}
    <div className="tabs"><button className={aba === 'usuarios' ? 'active' : ''} type="button" onClick={() => setAba('usuarios')}>Usuários</button><button className={aba === 'tipos' ? 'active' : ''} type="button" onClick={() => setAba('tipos')}>Tipos de programação</button></div>
    {aba === 'usuarios' ? <>
      <div className="settings-grid">
        <section className="card"><div className="section-title">Usuário conectado</div><div className="user-summary"><strong>{sessao?.usuario.nome}</strong><span>{sessao?.usuario.email}</span><span className="badge aberta">{sessao?.usuario.perfil}</span></div></section>
        {sessao?.usuario.perfil === 'administrador' && <section className="card"><div className="section-title">{editandoId ? 'Editar usuário' : 'Cadastrar usuário'}</div><form onSubmit={salvar}><div className="field"><label>Nome</label><input required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div><div className="field"><label>Login</label><input required value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} /></div><div className="field"><label>Senha</label><input required minLength={6} type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} /></div><div className="field"><label>Perfil</label><select value={form.perfil} onChange={(e) => setForm({ ...form, perfil: e.target.value })}><option value="tecnico">Operador</option><option value="consulta">Consulta</option><option value="administrador">Administrador</option></select></div><button className="btn btn-primary" type="submit">{editandoId ? 'Salvar alterações' : 'Criar usuário'}</button>{editandoId && <button className="btn btn-ghost" type="button" onClick={() => { setEditandoId(null); setForm({ nome: '', login: '', senha: '', perfil: 'tecnico' }); }}>Cancelar</button>}</form></section>}
      </div>
      <section className="card settings-users"><div className="section-title">Usuários cadastrados</div><table><thead><tr><th>Nome</th><th>Login</th><th>Perfil</th><th>Ação</th></tr></thead><tbody>{usuarios.map((usuario) => <tr key={usuario.id}><td>{usuario.nome}</td><td>{usuario.login}</td><td><span className="badge aberta">{usuario.perfil}</span></td><td><button className="btn btn-ghost" type="button" onClick={() => editar(usuario)}>Editar</button></td></tr>)}</tbody></table></section>
    </> : <div className="settings-grid"><section className="card"><div className="section-title">{tipoEditandoId ? 'Editar tipo de programação' : 'Cadastrar tipo de programação'}</div><form onSubmit={salvarTipo}><div className="field"><label>Nome do tipo</label><input required maxLength={80} value={tipoForm} onChange={(e) => setTipoForm(e.target.value)} /></div><button className="btn btn-primary" type="submit">{tipoEditandoId ? 'Salvar alterações' : 'Criar tipo'}</button>{tipoEditandoId && <button className="btn btn-ghost" type="button" onClick={() => { setTipoEditandoId(null); setTipoForm(''); }}>Cancelar</button>}</form></section><section className="card settings-users"><div className="section-title">Tipos cadastrados</div><table><thead><tr><th>Tipo</th><th>Ação</th></tr></thead><tbody>{tipos.map((tipo) => <tr key={tipo.id}><td>{tipo.nome}</td><td><button className="btn btn-ghost" type="button" onClick={() => editarTipo(tipo)}>Editar</button></td></tr>)}</tbody></table></section></div>}
  </div>;
}
