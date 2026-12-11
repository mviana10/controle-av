import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { obterSessao } from '../auth';

const COLUNAS = [
  { status: 'aberta', label: 'Abertas' },
  { status: 'em_andamento', label: 'Em Andamento' },
  { status: 'concluida', label: 'Concluídas' },
];

export default function Manutencao() {
  const podeAlterar = obterSessao()?.usuario.perfil !== 'consulta';
  const [lista, setLista] = useState<any[]>([]);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ equipamentoCodigo: '', tipo: 'corretiva', problema: '' });
  const [mostrarForm, setMostrarForm] = useState(false);

  function carregar() {
    api.listarManutencoes().then(setLista).catch((e) => setErro(e.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function abrirChamado(e: React.FormEvent) {
    e.preventDefault();
    try {
      setErro('');
      const equip = await api.buscarEquipamentoPorCodigo(form.equipamentoCodigo);
      await api.criarManutencao({
        equipamentoId: equip.id,
        tipo: form.tipo,
        problema: form.problema,
      });
      setMostrarForm(false);
      setForm({ equipamentoCodigo: '', tipo: 'corretiva', problema: '' });
      setMsg('Chamado de manutenção aberto.');
      carregar();
    } catch (e: any) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Manutenção</h1>
          <div className="crumbs">Preventiva e corretiva</div>
        </div>
        {podeAlterar && <button className="btn btn-primary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? 'Cancelar' : '+ Abrir Chamado'}
        </button>}
      </div>

      {erro && <div className="error">{erro}</div>}
      {msg && <div className="success-msg">{msg}</div>}

      <div className="grid kpi" style={{ marginBottom: 18 }}>
        {COLUNAS.map((c) => (
          <div key={c.status} className="card kpi-card c4">
            <div className="value">{lista.filter((m) => m.status === c.status).length}</div>
            <div className="label">{c.label}</div>
          </div>
        ))}
      </div>

      {mostrarForm && podeAlterar && (
        <form onSubmit={abrirChamado} className="card" style={{ marginBottom: 16, maxWidth: 480 }}>
          <div className="field">
            <label>Equipamento (código de barras ou patrimônio)</label>
            <input required value={form.equipamentoCodigo} onChange={(e) => setForm({ ...form, equipamentoCodigo: e.target.value })} />
          </div>
          <div className="field">
            <label>Tipo</label>
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option value="corretiva">Corretiva</option>
              <option value="preventiva">Preventiva</option>
            </select>
          </div>
          <div className="field">
            <label>Problema Relatado</label>
            <textarea rows={2} value={form.problema} onChange={(e) => setForm({ ...form, problema: e.target.value })} />
          </div>
          <button className="btn btn-primary" type="submit">Salvar</button>
        </form>
      )}

      <div className="kanban">
        {COLUNAS.map((col) => (
          <div key={col.status} className="kb-col">
            <div className={`kb-col-head ${col.status}`}>
              {col.label} <span>{lista.filter((m) => m.status === col.status).length}</span>
            </div>
            {lista.filter((m) => m.status === col.status).map((m) => (
              <div key={m.id} className="kb-card">
                <div className="t">{m.equipamento.descricao}</div>
                <div className="s">{m.equipamento.patrimonio} · {m.tipo}{m.responsavel ? ` · ${m.responsavel.nome}` : ''}</div>
                {m.status !== 'concluida' && (
                  <button
                    className="btn btn-ghost"
                    style={{ marginTop: 8, padding: '5px 10px', fontSize: 11 }}
                    onClick={async () => {
                      await api.concluirManutencao(m.id, {});
                      carregar();
                    }}
                  >
                    Concluir
                  </button>
                )}
              </div>
            ))}
            {lista.filter((m) => m.status === col.status).length === 0 && (
              <div style={{ fontSize: 12, color: 'var(--texto-3)', padding: '4px 12px 12px' }}>Nenhum item.</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
