import { useState } from 'react';
import { api } from '../api/client';
import { obterSessao } from '../auth';

export default function Inventario() {
  const podeAlterar = obterSessao()?.usuario.perfil !== 'consulta';
  const [local, setLocal] = useState('');
  const [inventario, setInventario] = useState<any>(null);
  const [scan, setScan] = useState('');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');

  async function iniciar(e: React.FormEvent) {
    e.preventDefault();
    try {
      setErro('');
      const inv = await api.iniciarInventario({ local });
      setInventario(inv);
    } catch (e: any) {
      setErro(e.message);
    }
  }

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scan || !inventario) return;
    try {
      setErro('');
      const resultado = await api.lerInventario(inventario.id, scan);
      setMsg(`Conferido: ${resultado.equipamento.descricao} (${resultado.equipamento.patrimonio})`);
      setScan('');
      const atualizado = await api.buscarInventario(inventario.id);
      setInventario(atualizado);
    } catch (e: any) {
      setErro(e.message);
    }
  }

  async function finalizar() {
    const atualizado = await api.finalizarInventario(inventario.id);
    setInventario(await api.buscarInventario(atualizado.id));
    setMsg('Inventário finalizado. Divergências foram calculadas.');
  }

  const conferidos = inventario?.itens?.filter((i: any) => i.conferido).length || 0;
  const divergentes = inventario?.itens?.filter((i: any) => i.divergencia).length || 0;

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Inventário</h1>
          <div className="crumbs">Conferência física do acervo por leitura de código de barras</div>
        </div>
      </div>

      {erro && <div className="error">{erro}</div>}
      {msg && <div className="card" style={{ marginBottom: 14, color: 'var(--disponivel)', fontWeight: 600 }}>{msg}</div>}

      {!inventario && podeAlterar && (
        <form onSubmit={iniciar} className="card" style={{ maxWidth: 460, display: 'flex', gap: 10 }}>
          <input
            placeholder="Localização a conferir (ex.: Almoxarifado 2)"
            value={local}
            onChange={(e) => setLocal(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Iniciar Inventário</button>
        </form>
      )}

      {inventario && (
        <>
          <form onSubmit={handleScan} className="scan-bar">
            <div className="scan-ico">🔍</div>
            <div className="scan-bar-inner">
              <input
                placeholder="Escaneie os equipamentos encontrados no local..."
                value={scan}
                onChange={(e) => setScan(e.target.value)}
                autoFocus
              />
              <div className="hint">Inventário #{inventario.id} — {inventario.local || 'sem local definido'}</div>
            </div>
          </form>

          <div className="grid kpi" style={{ marginBottom: 16 }}>
            <div className="card">
              <div style={{ fontSize: 22, fontWeight: 800 }}>{inventario.itens.length}</div>
              <div style={{ fontSize: 11, color: 'var(--texto-2)', fontWeight: 600 }}>Esperados no local</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--disponivel)' }}>{conferidos}</div>
              <div style={{ fontSize: 11, color: 'var(--texto-2)', fontWeight: 600 }}>Conferidos (bipados)</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--baixado)' }}>{divergentes}</div>
              <div style={{ fontSize: 11, color: 'var(--texto-2)', fontWeight: 600 }}>Divergências</div>
            </div>
          </div>

          <div className="card" style={{ padding: 0, marginBottom: 14 }}>
            <table>
              <thead>
                <tr><th>Equipamento</th><th>Patrimônio</th><th>Conferido</th><th>Divergência</th></tr>
              </thead>
              <tbody>
                {inventario.itens.map((i: any) => (
                  <tr key={i.id}>
                    <td>{i.equipamento.descricao}</td>
                    <td>{i.equipamento.patrimonio}</td>
                    <td>{i.conferido ? '✓' : '—'}</td>
                    <td>{i.divergencia || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!inventario.finalizadoEm && (
            <div style={{ textAlign: 'right' }}>
              {podeAlterar && <button className="btn btn-primary" onClick={finalizar}>Finalizar Inventário</button>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
