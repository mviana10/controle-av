import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Icons } from '../components/Icons';

export default function Dashboard() {
  const [dados, setDados] = useState<any>(null);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<any[]>([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api.indicadores().then(setDados).catch((e) => setErro(e.message));
    api.listarCategorias().then(setCategorias).catch(() => {});
    api.listarHistorico().then((h) => setMovimentacoes(h.slice(0, 8))).catch(() => {});
  }, []);

  const nomeCategoria = (id: number | null) =>
    categorias.find((c) => c.id === id)?.nome || 'Sem categoria';

  const porCategoria: { categoriaId: number | null; _count: { _all: number } }[] =
    dados?.porCategoria || [];
  const maiorCategoria = Math.max(1, ...porCategoria.map((c) => c._count._all));

  const statusFatias = dados
    ? [
        { label: 'Disponível', valor: dados.disponivel, cor: 'var(--disponivel)' },
        { label: 'Em Uso', valor: dados.emUso, cor: 'var(--em-uso)' },
        { label: 'Em Manutenção', valor: dados.emManutencao, cor: 'var(--manutencao)' },
        { label: 'Reservado', valor: dados.reservado, cor: 'var(--reservado)' },
      ]
    : [];

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Dashboard</h1>
          <div className="crumbs">Indicadores gerenciais</div>
        </div>
      </div>

      {erro && <div className="error">Não foi possível carregar os indicadores: {erro}</div>}

      {dados && (
        <>
          <div className="grid kpi" style={{ marginBottom: 18 }}>
            <div className="card kpi-card c1">
              <div className="icon">{Icons.total}</div>
              <div className="value">{dados.total}</div>
              <div className="label">Total de Equipamentos</div>
            </div>
            <div className="card kpi-card c2">
              <div className="icon">{Icons.ok}</div>
              <div className="value">{dados.disponivel}</div>
              <div className="label">Disponíveis</div>
            </div>
            <div className="card kpi-card c3">
              <div className="icon">{Icons.clock}</div>
              <div className="value">{dados.emUso}</div>
              <div className="label">Em Uso</div>
            </div>
            <div className="card kpi-card c4">
              <div className="icon">{Icons.wrench}</div>
              <div className="value">{dados.emManutencao}</div>
              <div className="label">Em Manutenção</div>
            </div>
            <div className="card kpi-card c5">
              <div className="icon">{Icons.programacoes}</div>
              <div className="value">{dados.reservado}</div>
              <div className="label">Reservados</div>
            </div>
            <div className="card kpi-card c6">
              <div className="icon">{Icons.wrench}</div>
              <div className="value">{dados.baixado}</div>
              <div className="label">Baixados</div>
            </div>
          </div>

          <div className="dash-grid">
            <div className="card">
              <div className="section-title">Equipamentos por Categoria</div>
              {porCategoria.length > 0 ? (
                <div className="bars">
                  {porCategoria.map((c) => (
                    <div className="bar-col" key={String(c.categoriaId)}>
                      <div className="bar-val">{c._count._all}</div>
                      <div className="bar" style={{ height: `${(c._count._all / maiorCategoria) * 100}%` }} />
                      <div className="bar-label">{nomeCategoria(c.categoriaId)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--texto-3)', fontSize: 12.5 }}>Nenhum equipamento cadastrado ainda.</div>
              )}
            </div>

            <div className="card">
              <div className="section-title">Equipamentos por Status</div>
              <div className="donut-wrap">
                <svg width="120" height="120" viewBox="0 0 42 42">
                  <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#E1E4E8" strokeWidth="6" />
                  {(() => {
                    let acumulado = 0;
                    const total = Math.max(1, dados.total);
                    return statusFatias.map((f) => {
                      const pct = (f.valor / total) * 100;
                      const el = (
                        <circle
                          key={f.label}
                          cx="21" cy="21" r="15.9" fill="transparent"
                          stroke={f.cor} strokeWidth="6"
                          strokeDasharray={`${pct} ${100 - pct}`}
                          strokeDashoffset={25 - acumulado}
                          transform="rotate(-90 21 21)"
                        />
                      );
                      acumulado += pct;
                      return el;
                    });
                  })()}
                  <text x="21" y="19" textAnchor="middle" fontSize="6" fontWeight="700" fill="#201F1E">{dados.total}</text>
                  <text x="21" y="25" textAnchor="middle" fontSize="3.4" fill="#8A8886">itens</text>
                </svg>
                <div className="legend">
                  {statusFatias.map((f) => (
                    <div className="row" key={f.label}>
                      <div className="sw" style={{ background: f.cor }} />
                      {f.label} — {f.valor}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="section-title">Últimas Movimentações</div>
            <table>
              <thead><tr><th>Data/Hora</th><th>Equipamento</th><th>Programação</th><th>Tipo</th><th>Usuário</th></tr></thead>
              <tbody>
                {movimentacoes.map((m) => (
                  <tr key={m.id}>
                    <td>{new Date(m.dataHora).toLocaleString('pt-BR')}</td>
                    <td>{m.equipamento?.descricao} · {m.equipamento?.patrimonio}</td>
                    <td>{m.programacao?.numero || '—'}</td>
                    <td><span className="badge em_uso">{m.tipoMovimento.replace('_', ' ')}</span></td>
                    <td>{m.usuario?.nome || '—'}</td>
                  </tr>
                ))}
                {movimentacoes.length === 0 && (
                  <tr><td colSpan={5} style={{ color: 'var(--texto-3)' }}>Nenhuma movimentação registrada ainda.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!dados && !erro && <div className="card">Carregando indicadores...</div>}
    </div>
  );
}
