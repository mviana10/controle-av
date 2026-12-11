import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { obterSessao } from '../auth';

export default function NovaProgramacao() {
  if (obterSessao()?.usuario.perfil === 'consulta') return <div className="error">Seu perfil permite somente visualização.</div>;
  const [form, setForm] = useState({ nomeEvento: '', dataEvento: '', local: '', solicitante: '', observacoes: '', tipo: 'rotativa' });
  const [tipos, setTipos] = useState<any[]>([]);
  const [erro, setErro] = useState('');
  const nav = useNavigate();

  useEffect(() => {
    api.listarTiposProgramacao().then((opcoes) => {
      setTipos(opcoes);
      const rotativa = opcoes.find((tipo) => tipo.nome.toLowerCase() === 'rotativa');
      if (rotativa) setForm((atual) => ({ ...atual, tipo: rotativa.nome }));
    }).catch((e) => setErro(e.message));
  }, []);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.criarProgramacao(form);
      nav('/programacoes');
    } catch (e: any) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Nova Programação</h1>
          <div className="crumbs">Cadastro de evento</div>
        </div>
      </div>

      {erro && <div className="error">{erro}</div>}

      <form onSubmit={salvar} className="card" style={{ maxWidth: 560 }}>
        <div className="field">
          <label>Tipo de programação</label>
          <select required value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>{tipos.map((tipo) => <option key={tipo.id} value={tipo.nome}>{tipo.nome}</option>)}</select>
        </div>
        <div className="field">
          <label>Nome da Programação / Evento</label>
          <input required value={form.nomeEvento} onChange={(e) => setForm({ ...form, nomeEvento: e.target.value })} />
        </div>
        <div className="field">
          <label>Data</label>
          <input required type="date" value={form.dataEvento} onChange={(e) => setForm({ ...form, dataEvento: e.target.value })} />
        </div>
        <div className="field">
          <label>Local</label>
          <input value={form.local} onChange={(e) => setForm({ ...form, local: e.target.value })} />
        </div>
        <div className="field">
          <label>Solicitante</label>
          <input value={form.solicitante} onChange={(e) => setForm({ ...form, solicitante: e.target.value })} />
        </div>
        <div className="field">
          <label>Observações</label>
          <textarea rows={3} value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} />
        </div>
        <button className="btn btn-primary" type="submit">Criar Programação</button>
      </form>
    </div>
  );
}
