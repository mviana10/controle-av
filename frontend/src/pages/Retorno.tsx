import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { obterSessao } from '../auth';

const CONDICOES = [
  { valor: 'ok', label: 'OK' },
  { valor: 'avariado', label: 'Avariado' },
  { valor: 'extraviado', label: 'Extraviado' },
  { valor: 'manutencao', label: 'Manutenção' },
];

export default function Retorno() {
  const podeAlterar = obterSessao()?.usuario.perfil !== 'consulta';
  const [numeroProg, setNumeroProg] = useState('');
  const [programacoes, setProgramacoes] = useState<any[]>([]);
  const [programacao, setProgramacao] = useState<any>(null);
  const [pendentes, setPendentes] = useState<any[]>([]);
  const [condicoes, setCondicoes] = useState<Record<number, string>>({});
  const [observacoes, setObservacoes] = useState<Record<number, string>>({});
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [codigoRetorno, setCodigoRetorno] = useState('');
  const [checklists, setChecklists] = useState<Record<number, { itens: boolean; funcionamento: boolean; integridade: boolean }>>({});

  useEffect(() => { api.listarProgramacoes().then(setProgramacoes).catch(() => {}); }, []);

  function localizarRetorno(event: React.FormEvent) {
    event.preventDefault();
    const codigo = codigoRetorno.trim().toLowerCase();
    const movimento = pendentes.find((item) => item.equipamento.codigoBarras.toLowerCase() === codigo || item.equipamento.patrimonio.toLowerCase() === codigo);
    if (!movimento) { setErro('Equipamento não encontrado entre os itens pendentes desta programação.'); return; }
    setErro('');
    document.getElementById(`retorno-${movimento.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setCodigoRetorno('');
  }

  async function buscarProgramacao(e: React.FormEvent) {
    e.preventDefault();
    try {
      setErro('');
      const busca = numeroProg.trim();
      const encontrada = programacoes.find((item) => item.numero.toLowerCase() === busca.toLowerCase() || item.nomeEvento.toLowerCase() === busca.toLowerCase());
      const prog = await api.buscarProgramacaoPorNumero(encontrada?.numero || busca);
      const pend = await api.pendentesRetorno(prog.id);
      setProgramacao(prog);
      setPendentes(pend);
      const iniciais: Record<number, string> = {};
      pend.forEach((m: any) => (iniciais[m.id] = 'ok'));
      setCondicoes(iniciais);
    } catch (e: any) {
      setErro(e.message);
      setProgramacao(null);
    }
  }

  async function registrarRetorno(movId: number) {
    try {
      setErro('');
      await api.registrarRetorno(movId, {
        condicaoRetorno: condicoes[movId] || 'ok',
        checklistRetorno: checklists[movId] || { itens: true, funcionamento: true, integridade: true },
        observacao: observacoes[movId],
      });
      setPendentes((prev) => prev.filter((m) => m.id !== movId));
      setMsg('Retorno registrado com sucesso.');
    } catch (e: any) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Retorno / Checklist</h1>
          <div className="crumbs">Conferência de devolução por código de barras</div>
        </div>
      </div>

      {erro && <div className="error">{erro}</div>}
      {msg && <div className="card" style={{ marginBottom: 14, color: 'var(--disponivel)', fontWeight: 600 }}>{msg}</div>}

      {!programacao && (
        <form onSubmit={buscarProgramacao} className="card" style={{ maxWidth: 460, display: 'flex', gap: 10 }}>
          <input
            list="programacoes-retorno"
            placeholder="Pesquise pelo nome ou número da programação"
            value={numeroProg}
            onChange={(e) => setNumeroProg(e.target.value)}
          />
          <datalist id="programacoes-retorno">
            {programacoes.map((item) => <option key={item.id} value={item.nomeEvento}>{item.numero} · {item.nomeEvento}</option>)}
          </datalist>
          <button className="btn btn-primary" type="submit">Abrir</button>
        </form>
      )}

      {programacao && (
        <>
          <div className="crumbs" style={{ marginBottom: 10 }}>
            Programação {programacao.numero} · {programacao.nomeEvento} — {pendentes.length} itens pendentes
          </div>

          <form onSubmit={localizarRetorno} className="scan-bar">
            <div className="scan-ico">🔍</div>
            <div className="scan-bar-inner"><input placeholder="Leia o código do equipamento para localizar o retorno..." value={codigoRetorno} onChange={(e) => setCodigoRetorno(e.target.value)} autoFocus /><div className="hint">A leitura localiza o equipamento pendente para conferência.</div></div>
          </form>

          {pendentes.map((m) => (
            <div key={m.id} id={`retorno-${m.id}`} className="card" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong>{m.equipamento.descricao}</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--texto-3)' }}>
                    {m.equipamento.patrimonio} · saída em {new Date(m.dataSaida).toLocaleString('pt-BR')}
                  </div>
                </div>
                {podeAlterar && <div>
                  {CONDICOES.map((c) => (
                    <button
                      key={c.valor}
                      type="button"
                      className={`pill ${condicoes[m.id] === c.valor ? `sel ${c.valor}` : ''}`}
                      onClick={() => setCondicoes({ ...condicoes, [m.id]: c.valor })}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>}
              </div>
              {podeAlterar && condicoes[m.id] !== 'ok' && (
                <div className="field" style={{ marginTop: 10 }}>
                  <label>Observação da avaria</label>
                  <textarea
                    rows={2}
                    value={observacoes[m.id] || ''}
                    onChange={(e) => setObservacoes({ ...observacoes, [m.id]: e.target.value })}
                  />
                </div>
              )}
              {podeAlterar && <div className="checklist-row"><label><input type="checkbox" checked={checklists[m.id]?.itens ?? true} onChange={(e) => setChecklists({ ...checklists, [m.id]: { ...(checklists[m.id] || { itens: true, funcionamento: true, integridade: true }), itens: e.target.checked } })} /> Itens conferidos</label><label><input type="checkbox" checked={checklists[m.id]?.funcionamento ?? true} onChange={(e) => setChecklists({ ...checklists, [m.id]: { ...(checklists[m.id] || { itens: true, funcionamento: true, integridade: true }), funcionamento: e.target.checked } })} /> Funcionamento</label><label><input type="checkbox" checked={checklists[m.id]?.integridade ?? true} onChange={(e) => setChecklists({ ...checklists, [m.id]: { ...(checklists[m.id] || { itens: true, funcionamento: true, integridade: true }), integridade: e.target.checked } })} /> Integridade física</label></div>}
              {podeAlterar && <div style={{ marginTop: 10, textAlign: 'right' }}>
                <button className="btn btn-primary" onClick={() => registrarRetorno(m.id)}>
                  Registrar Retorno
                </button>
              </div>}
            </div>
          ))}

          {pendentes.length === 0 && (
            <div className="card" style={{ color: 'var(--texto-3)' }}>Todos os itens desta programação já retornaram.</div>
          )}
        </>
      )}
    </div>
  );
}
