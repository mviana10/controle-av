import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { obterSessao } from '../auth';
import EditarProgramacaoModal from '../components/EditarProgramacaoModal';

export default function Programacoes() {
  const [lista, setLista] = useState<any[]>([]);
  const [erro, setErro] = useState('');
  const nav = useNavigate();
  const podeAlterar = obterSessao()?.usuario.perfil !== 'consulta';
  const isAdmin = obterSessao()?.usuario.perfil === 'administrador';
  const [programacaoEditando, setProgramacaoEditando] = useState<any>(null);

  useEffect(() => {
    api.listarProgramacoes().then(setLista).catch((e) => setErro(e.message));
  }, []);

  async function excluir(programacao: any) {
    if (!window.confirm(`Excluir a programação ${programacao.numero} - ${programacao.nomeEvento}?`)) return;
    try { await api.excluirProgramacao(programacao.id); setLista((atual) => atual.filter((item) => item.id !== programacao.id)); }
    catch (e: any) { setErro(e.message); }
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Programações</h1>
          <div className="crumbs">Eventos vinculados ao acervo</div>
        </div>
        {podeAlterar && <button className="btn btn-primary" onClick={() => nav('/programacoes/nova')}>+ Nova Programação</button>}
      </div>

      {erro && <div className="error">{erro}</div>}

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table>
          <thead>
            <tr><th>Nº</th><th>Programação</th><th>Tipo</th><th>Data</th><th>Local</th><th>Status</th>{podeAlterar && <th>Ações</th>}</tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id}>
                <td>{p.numero}</td>
                <td>{p.nomeEvento}</td>
                <td><span className="badge em_uso">{p.tipo}</span></td>
                <td>{new Date(p.dataEvento).toLocaleDateString('pt-BR')}</td>
                <td>{p.local || '—'}</td>
                <td><span className={`badge ${p.status}`}>{p.status.replace('_', ' ')}</span></td>
                {podeAlterar && <td className="table-actions"><button className="btn btn-ghost" onClick={() => setProgramacaoEditando(p)}>Editar</button>{isAdmin && <button className="btn btn-danger" onClick={() => excluir(p)}>Excluir</button>}</td>}
              </tr>
            ))}
            {lista.length === 0 && (
              <tr><td colSpan={podeAlterar ? 7 : 6} style={{ color: 'var(--texto-3)' }}>Nenhuma programação cadastrada.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {programacaoEditando && <EditarProgramacaoModal programacao={programacaoEditando} onClose={() => setProgramacaoEditando(null)} onSaved={(atualizada) => { setLista((atual) => atual.map((item) => item.id === atualizada.id ? { ...item, ...atualizada } : item)); setProgramacaoEditando(null); }} />}
    </div>
  );
}
