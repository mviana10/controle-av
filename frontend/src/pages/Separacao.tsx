import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { obterSessao } from '../auth';

export default function Separacao() {
  const podeAlterar = obterSessao()?.usuario.perfil !== 'consulta';
  const [numeroProg, setNumeroProg] = useState('');
  const [programacoes, setProgramacoes] = useState<any[]>([]);
  const [programacao, setProgramacao] = useState<any>(null);
  const [scan, setScan] = useState('');
  const [separados, setSeparados] = useState<any[]>([]);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [usuarioUtilizacaoId, setUsuarioUtilizacaoId] = useState('');
  const [checklist, setChecklist] = useState({ cabo: true, acessorios: true, funcionamento: true });

  useEffect(() => {
    api.listarUsuarios().then(setUsuarios).catch(() => {});
    api.listarProgramacoes().then(setProgramacoes).catch(() => {});
  }, []);

  async function buscarProgramacao(e: React.FormEvent) {
    e.preventDefault();
    try {
      setErro('');
      const busca = numeroProg.trim();
      const encontrada = programacoes.find((item) => item.numero.toLowerCase() === busca.toLowerCase() || item.nomeEvento.toLowerCase() === busca.toLowerCase());
      const prog = await api.buscarProgramacaoPorNumero(encontrada?.numero || busca);
      setProgramacao(prog);
      setSeparados([]);
    } catch (e: any) {
      setErro(e.message);
      setProgramacao(null);
    }
  }

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scan || !programacao) return;
    try {
      setErro('');
      setMsg('');
      const equip = await api.buscarEquipamentoPorCodigo(scan);
      const mov = await api.registrarSaida({
        programacaoId: programacao.id,
        equipamentoId: equip.id,
        usuarioUtilizacaoId: usuarioUtilizacaoId ? Number(usuarioUtilizacaoId) : undefined,
        checklistSaida: checklist,
      });
      setSeparados((prev) => [{ ...mov, equipamento: equip }, ...prev]);
      setMsg(`Adicionado: ${equip.descricao} (${equip.patrimonio})`);
      setScan('');
    } catch (e: any) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Saída / Separação</h1>
          <div className="crumbs">Vinculação de equipamentos à programação via código de barras</div>
        </div>
      </div>

      {erro && <div className="error">{erro}</div>}

      {!programacao && (
        <form onSubmit={buscarProgramacao} className="card" style={{ maxWidth: 460, display: 'flex', gap: 10 }}>
          <input
            list="programacoes-separacao"
            placeholder="Pesquise pelo nome ou número da programação"
            value={numeroProg}
            onChange={(e) => setNumeroProg(e.target.value)}
          />
          <datalist id="programacoes-separacao">
            {programacoes.map((item) => <option key={item.id} value={item.nomeEvento}>{item.numero} · {item.nomeEvento}</option>)}
          </datalist>
          <button className="btn btn-primary" type="submit">Abrir</button>
        </form>
      )}

      {programacao && (
        <>
          <div className="crumbs" style={{ marginBottom: 10 }}>
            Programação {programacao.numero} · {programacao.nomeEvento} ·{' '}
            {new Date(programacao.dataEvento).toLocaleDateString('pt-BR')}
            {programacao.local ? ` · ${programacao.local}` : ''}
          </div>

          {podeAlterar && <form onSubmit={handleScan} className="scan-bar">
            <div className="scan-ico">🔍</div>
            <div className="scan-bar-inner">
              <input
                placeholder="Escaneie o equipamento para adicionar à separação..."
                value={scan}
                onChange={(e) => setScan(e.target.value)}
                autoFocus
              />
              <div className="hint">Cada leitura registra a saída e vincula o item a esta programação</div>
            </div>
          </form>}

          {podeAlterar && <div className="card separation-options">
            <div className="section-title">Conferência de saída</div>
            <div className="form-grid">
              <div className="field"><label>Responsável pela utilização</label><select value={usuarioUtilizacaoId} onChange={(e) => setUsuarioUtilizacaoId(e.target.value)}><option value="">Mesmo operador da saída</option>{usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome} ({u.login})</option>)}</select></div>
              <div className="field"><label>Checklist</label><div className="checklist-row"><label><input type="checkbox" checked={checklist.cabo} onChange={(e) => setChecklist({ ...checklist, cabo: e.target.checked })} /> Cabo/acessórios</label><label><input type="checkbox" checked={checklist.acessorios} onChange={(e) => setChecklist({ ...checklist, acessorios: e.target.checked })} /> Itens conferidos</label><label><input type="checkbox" checked={checklist.funcionamento} onChange={(e) => setChecklist({ ...checklist, funcionamento: e.target.checked })} /> Funcionamento</label></div></div>
            </div>
          </div>}

          {msg && <div className="card" style={{ marginBottom: 14, color: 'var(--disponivel)', fontWeight: 600 }}>{msg}</div>}

          <div className="card" style={{ padding: 0 }}>
            <div className="section-title" style={{ padding: '14px 16px 0' }}>
              Separados nesta sessão ({separados.length})
            </div>
            <table>
              <thead>
                <tr><th>Equipamento</th><th>Patrimônio</th><th>Horário</th></tr>
              </thead>
              <tbody>
                {separados.map((m) => (
                  <tr key={m.id}>
                    <td>{m.equipamento.descricao}</td>
                    <td>{m.equipamento.patrimonio}</td>
                    <td>{new Date(m.dataSaida).toLocaleTimeString('pt-BR')}</td>
                  </tr>
                ))}
                {separados.length === 0 && (
                  <tr><td colSpan={3} style={{ color: 'var(--texto-3)', padding: '12px 16px' }}>Nenhum item escaneado ainda.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
