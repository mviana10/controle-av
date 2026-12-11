import { useEffect, useState } from 'react';
import { api } from '../api/client';

type Props = { programacao: any; onClose: () => void; onSaved: (programacao: any) => void };

export default function EditarProgramacaoModal({ programacao, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    nomeEvento: programacao.nomeEvento || '', dataEvento: programacao.dataEvento?.slice(0, 10) || '',
    local: programacao.local || '', solicitante: programacao.solicitante || '',
    observacoes: programacao.observacoes || '', tipo: programacao.tipo || 'rotativa',
  });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [tipos, setTipos] = useState<any[]>([]);

  useEffect(() => {
    api.listarTiposProgramacao().then(setTipos).catch((e) => setErro(e.message));
  }, []);

  async function salvar(event: React.FormEvent) {
    event.preventDefault(); setErro(''); setSalvando(true);
    try { const atualizada = await api.atualizarProgramacao(programacao.id, form); onSaved(atualizada); onClose(); }
    catch (e: any) { setErro(e.message); } finally { setSalvando(false); }
  }

  return <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal edit-modal">
      <button className="modal-close" type="button" onClick={onClose}>✕</button>
      <div className="modal-edit-head"><div className="edit-kicker">Editar programação</div><h2>{programacao.numero}</h2><p>Atualize os dados do evento sem alterar seu número.</p></div>
      {erro && <div className="error" style={{ margin: '0 22px 14px' }}>{erro}</div>}
      <form className="tab-content" onSubmit={salvar}>
        <div className="field"><label>Nome da programação / evento</label><input required value={form.nomeEvento} onChange={(e) => setForm({ ...form, nomeEvento: e.target.value })} /></div>
        <div className="form-grid"><div className="field"><label>Tipo</label><select required value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>{tipos.map((tipo) => <option key={tipo.id} value={tipo.nome}>{tipo.nome}</option>)}</select></div><div className="field"><label>Data</label><input required type="date" value={form.dataEvento} onChange={(e) => setForm({ ...form, dataEvento: e.target.value })} /></div><div className="field"><label>Local</label><input value={form.local} onChange={(e) => setForm({ ...form, local: e.target.value })} /></div><div className="field"><label>Solicitante</label><input value={form.solicitante} onChange={(e) => setForm({ ...form, solicitante: e.target.value })} /></div></div>
        <div className="field"><label>Observações</label><textarea rows={3} value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></div>
        <div className="edit-actions"><button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button><button className="btn btn-primary" type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alterações'}</button></div>
      </form>
    </div>
  </div>;
}
