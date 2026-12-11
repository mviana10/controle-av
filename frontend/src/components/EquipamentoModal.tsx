import { useEffect, useState } from 'react';
import { api, urlFoto } from '../api/client';
import EditarEquipamentoModal from './EditarEquipamentoModal';
import { obterSessao } from '../auth';

type Aba = 'dados' | 'historico' | 'manutencoes';

export default function EquipamentoModal({ id, onClose }: { id: number; onClose: () => void }) {
  const [equip, setEquip] = useState<any>(null);
  const [historico, setHistorico] = useState<any[]>([]);
  const [manutencoes, setManutencoes] = useState<any[]>([]);
  const [aba, setAba] = useState<Aba>('dados');
  const [erro, setErro] = useState('');
  const [editando, setEditando] = useState(false);
  const podeEditar = obterSessao()?.usuario.perfil !== 'consulta';

  useEffect(() => {
    api.buscarEquipamentoPorId(id).then(setEquip).catch((e) => setErro(e.message));
    api.listarHistorico({ equipamentoId: id }).then(setHistorico).catch(() => {});
    api.listarManutencoes({ equipamentoId: id }).then(setManutencoes).catch(() => {});
  }, [id]);

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>

        {erro && <div className="error" style={{ margin: 20 }}>{erro}</div>}

        {equip && (
          <>
            <div className="modal-head">
              {equip.fotoUrl ? (
                <img className="foto-lg" src={urlFoto(equip.fotoUrl)} alt={equip.descricao} />
              ) : (
                <div className="foto-lg ph">📦</div>
              )}
              <div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{equip.descricao}</div>
                <div style={{ fontSize: 11.5, color: 'var(--texto-3)', margin: '3px 0 8px' }}>
                  Patrimônio {equip.patrimonio} · Cód. Barras {equip.codigoBarras}
                </div>
                <span className={`badge ${equip.status}`}>{equip.status.replace('_', ' ')}</span>
                {podeEditar && <button className="btn btn-secondary modal-edit-button" type="button" onClick={() => setEditando(true)}>Editar</button>}
              </div>
            </div>

            <div className="tabs">
              <button className={`tab ${aba === 'dados' ? 'active' : ''}`} onClick={() => setAba('dados')}>Dados Gerais</button>
              <button className={`tab ${aba === 'historico' ? 'active' : ''}`} onClick={() => setAba('historico')}>Histórico</button>
              <button className={`tab ${aba === 'manutencoes' ? 'active' : ''}`} onClick={() => setAba('manutencoes')}>Manutenções</button>
            </div>

            <div className="tab-content">
              {aba === 'dados' && (
                <div className="info-grid">
                  <div className="info-item"><div className="k">Categoria</div><div className="v">{equip.categoria?.nome || '—'}</div></div>
                  <div className="info-item"><div className="k">Marca / Modelo</div><div className="v">{equip.marca || '—'} / {equip.modelo || '—'}</div></div>
                  <div className="info-item"><div className="k">Número de Série</div><div className="v">{equip.numeroSerie || '—'}</div></div>
                  <div className="info-item"><div className="k">Localização</div><div className="v">{equip.localizacao || '—'}</div></div>
                  <div className="info-item"><div className="k">Status Atual</div><div className="v">{equip.status.replace('_', ' ')}</div></div>
                  <div className="info-item"><div className="k">Observações</div><div className="v">{equip.observacoes || '—'}</div></div>
                </div>
              )}

              {aba === 'historico' && (
                <div className="timeline">
                  {historico.map((h) => (
                    <div className="tl-item" key={h.id}>
                      <div className="tl-date">{new Date(h.dataHora).toLocaleString('pt-BR')}</div>
                      <div className="tl-title">{h.tipoMovimento.replace('_', ' ')}{h.programacao ? ` — ${h.programacao.numero} ${h.programacao.nomeEvento}` : ''}</div>
                      <div className="tl-desc">{h.descricao}{h.usuario ? ` · ${h.usuario.nome}` : ''}</div>
                    </div>
                  ))}
                  {historico.length === 0 && <div style={{ color: 'var(--texto-3)', fontSize: 12.5 }}>Nenhuma movimentação registrada ainda.</div>}
                </div>
              )}

              {aba === 'manutencoes' && (
                <table>
                  <thead><tr><th>Data</th><th>Tipo</th><th>Problema</th><th>Status</th></tr></thead>
                  <tbody>
                    {manutencoes.map((m) => (
                      <tr key={m.id}>
                        <td>{new Date(m.dataAbertura).toLocaleDateString('pt-BR')}</td>
                        <td>{m.tipo}</td>
                        <td>{m.problema || '—'}</td>
                        <td><span className={`badge ${m.status === 'concluida' ? 'concluida' : 'em_manutencao'}`}>{m.status.replace('_', ' ')}</span></td>
                      </tr>
                    ))}
                    {manutencoes.length === 0 && (
                      <tr><td colSpan={4} style={{ color: 'var(--texto-3)' }}>Nenhuma manutenção registrada.</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {!equip && !erro && <div style={{ padding: 24 }}>Carregando...</div>}
      </div>
      {editando && equip && <EditarEquipamentoModal equipamento={equip} onClose={() => setEditando(false)} onSaved={async () => { setEditando(false); setEquip(await api.buscarEquipamentoPorId(id)); }} />}
    </div>
  );
}
