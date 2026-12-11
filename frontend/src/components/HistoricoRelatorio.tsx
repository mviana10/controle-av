import { useEffect, useState } from 'react';
import { api } from '../api/client';

type Props = { titulo: string; subtitulo: string; mostrarResumo?: boolean };

type Filtros = { dataInicio: string; dataFim: string; equipamentoId: string; tipo: string; usuarioId: string; busca: string };

const TIPOS = ['cadastro', 'saida', 'retorno', 'avaria', 'manutencao_aberta', 'manutencao_concluida', 'baixa', 'inventario', 'edicao'];
const nomeTipo = (tipo: string) => tipo.replace(/_/g, ' ');
const escapeHtml = (valor: unknown) => String(valor ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function HistoricoRelatorio({ titulo, subtitulo, mostrarResumo = false }: Props) {
  const [lista, setLista] = useState<any[]>([]);
  const [equipamentos, setEquipamentos] = useState<any[]>([]);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [dados, setDados] = useState<any>(null);
  const [erro, setErro] = useState('');
  const [filtros, setFiltros] = useState<Filtros>({ dataInicio: '', dataFim: '', equipamentoId: '', tipo: '', usuarioId: '', busca: '' });

  async function carregar() {
    try {
      setErro('');
      const resultado = await api.listarHistorico({ ...filtros, equipamentoId: filtros.equipamentoId ? Number(filtros.equipamentoId) : undefined, usuarioId: filtros.usuarioId ? Number(filtros.usuarioId) : undefined });
      setLista(resultado);
    } catch (e: any) { setErro(e.message); }
  }

  useEffect(() => {
    api.listarEquipamentos().then(setEquipamentos).catch(() => {});
    api.listarUsuarios().then(setUsuarios).catch(() => {});
    if (mostrarResumo) api.resumoRelatorios().then(setDados).catch(() => {});
    carregar();
  }, []);

  function limpar() { setFiltros({ dataInicio: '', dataFim: '', equipamentoId: '', tipo: '', usuarioId: '', busca: '' }); setTimeout(carregar, 0); }

  function imprimir() {
    const janela = window.open('', '_blank', 'width=1200,height=800');
    if (!janela) return;
    const linhas = lista.map((h) => `<tr><td>${escapeHtml(new Date(h.dataHora).toLocaleString('pt-BR'))}</td><td>${escapeHtml(h.equipamento?.descricao)}<br>${escapeHtml(h.equipamento?.patrimonio)}</td><td>${escapeHtml(h.programacao?.numero || '-')}</td><td>${escapeHtml(nomeTipo(h.tipoMovimento))}</td><td>${escapeHtml(h.usuario?.nome || '-')}</td><td>${escapeHtml(h.descricao || '-')}</td></tr>`).join('');
    janela.document.write(`<html><head><title>${escapeHtml(titulo)}</title><style>body{font-family:Arial,sans-serif;color:#111}h1{font-size:20px}p{color:#666;font-size:12px}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #ccc;padding:7px;text-align:left}th{background:#eee;text-transform:uppercase;font-size:10px}</style></head><body><h1>${escapeHtml(titulo)}</h1><p>${escapeHtml(subtitulo)} | Registros: ${lista.length}</p><table><thead><tr><th>Data/Hora</th><th>Equipamento</th><th>Programação</th><th>Tipo</th><th>Usuário</th><th>Descrição</th></tr></thead><tbody>${linhas}</tbody></table></body></html>`);
    janela.document.close(); janela.focus(); janela.print();
  }

  function exportarExcel() {
    const cabecalho = ['Data/Hora', 'Equipamento', 'Patrimônio', 'Programação', 'Tipo', 'Usuário', 'Descrição'];
    const linhas = lista.map((h) => [new Date(h.dataHora).toLocaleString('pt-BR'), h.equipamento?.descricao, h.equipamento?.patrimonio, h.programacao?.numero || '', nomeTipo(h.tipoMovimento), h.usuario?.nome || '', h.descricao || '']);
    const csv = '\ufeff' + [cabecalho, ...linhas].map((linha) => linha.map((valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `historico-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(url);
  }

  return <div className="history-report">
    <div className="topbar"><div><h1>{titulo}</h1><div className="crumbs">{subtitulo}</div></div><div className="report-actions"><button className="btn btn-secondary" onClick={imprimir}>Gerar relatório PDF</button><button className="btn btn-primary" onClick={exportarExcel}>Gerar relatório Excel</button></div></div>
    {mostrarResumo && dados && <div className="grid kpi report-summary"><div className="card kpi-card"><div className="value">{dados.equipamentos}</div><div className="label">Equipamentos</div></div><div className="card kpi-card"><div className="value">{dados.movimentacoes}</div><div className="label">Movimentações</div></div><div className="card kpi-card"><div className="value">{dados.manutencoesAbertas}</div><div className="label">Manutenções abertas</div></div><div className="card kpi-card"><div className="value">{dados.inventarios}</div><div className="label">Inventários</div></div></div>}
    <section className="card report-filters"><div className="section-title">Filtros da consulta</div><div className="report-filter-grid"><div><label>Data inicial</label><input type="date" value={filtros.dataInicio} onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })} /></div><div><label>Data final</label><input type="date" value={filtros.dataFim} onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })} /></div><div><label>Equipamento</label><select value={filtros.equipamentoId} onChange={(e) => setFiltros({ ...filtros, equipamentoId: e.target.value })}><option value="">Todos</option>{equipamentos.map((e) => <option key={e.id} value={e.id}>{e.patrimonio} - {e.descricao}</option>)}</select></div><div><label>Tipo de movimento</label><select value={filtros.tipo} onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}><option value="">Todos</option>{TIPOS.map((tipo) => <option key={tipo} value={tipo}>{nomeTipo(tipo)}</option>)}</select></div><div><label>Usuário</label><select value={filtros.usuarioId} onChange={(e) => setFiltros({ ...filtros, usuarioId: e.target.value })}><option value="">Todos</option>{usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}</select></div><div><label>Descrição ou busca livre</label><input placeholder="Descrição, patrimônio ou equipamento" value={filtros.busca} onChange={(e) => setFiltros({ ...filtros, busca: e.target.value })} /></div></div><div className="report-filter-actions"><button className="btn btn-primary" onClick={carregar}>Pesquisar</button><button className="btn btn-ghost" onClick={limpar}>Limpar filtros</button><span className="report-count">{lista.length} registro(s)</span></div></section>
    {erro && <div className="error">{erro}</div>}
    <div className="card report-table"><table><thead><tr><th>Data/Hora</th><th>Equipamento</th><th>Programação</th><th>Tipo</th><th>Usuário</th><th>Descrição</th></tr></thead><tbody>{lista.map((h) => <tr key={h.id}><td>{new Date(h.dataHora).toLocaleString('pt-BR')}</td><td>{h.equipamento?.descricao}<br /><small>{h.equipamento?.patrimonio}</small></td><td>{h.programacao?.numero || '—'}</td><td><span className="badge em_uso">{nomeTipo(h.tipoMovimento)}</span></td><td>{h.usuario?.nome || '—'}</td><td>{h.descricao || '—'}</td></tr>)}{lista.length === 0 && <tr><td colSpan={6} className="empty-cell">Nenhum registro encontrado para os filtros.</td></tr>}</tbody></table></div>
  </div>;
}
