import { useEffect, useState } from 'react';
import { api } from '../api/client';

type Props = { equipamento: any; onClose: () => void; onSaved: (equipamento: any) => void };

export default function EditarEquipamentoModal({ equipamento, onClose, onSaved }: Props) {
  const [categorias, setCategorias] = useState<any[]>([]);
  const [form, setForm] = useState({
    descricao: equipamento.descricao || '', categoriaId: equipamento.categoriaId ? String(equipamento.categoriaId) : '',
    marca: equipamento.marca || '', modelo: equipamento.modelo || '', numeroSerie: equipamento.numeroSerie || '',
    status: equipamento.status || 'disponivel', localizacao: equipamento.localizacao || '', observacoes: equipamento.observacoes || '',
  });
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoExistente, setFotoExistente] = useState(equipamento.fotoUrl || '');
  const [equipamentosComFoto, setEquipamentosComFoto] = useState<any[]>([]);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    api.listarCategorias().then(setCategorias).catch(() => {});
    api.listarEquipamentos().then((lista) => setEquipamentosComFoto(lista.filter((item) => item.fotoUrl && item.id !== equipamento.id))).catch(() => {});
  }, [equipamento.id]);

  async function salvar(event: React.FormEvent) {
    event.preventDefault(); setErro(''); setSalvando(true);
    try {
      let fotoUrl = fotoExistente || undefined;
      if (foto) fotoUrl = (await api.uploadFoto(foto)).url;
      const atualizado = await api.atualizarEquipamento(equipamento.id, {
        ...form, categoriaId: form.categoriaId ? Number(form.categoriaId) : undefined, fotoUrl,
      });
      onSaved(atualizado); onClose();
    } catch (e: any) { setErro(e.message); } finally { setSalvando(false); }
  }

  return <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal edit-modal">
      <button className="modal-close" type="button" onClick={onClose}>✕</button>
      <div className="modal-edit-head"><div><div className="edit-kicker">Editar cadastro</div><h2>{equipamento.descricao}</h2><p>{equipamento.patrimonio} · {equipamento.codigoBarras}</p></div></div>
      {erro && <div className="error" style={{ margin: '0 22px 14px' }}>{erro}</div>}
      <form className="tab-content" onSubmit={salvar}>
        <div className="form-grid">
          <div className="field full"><label>Descrição</label><input required value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} /></div>
          <div className="field"><label>Categoria</label><select value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}><option value="">Sem categoria</option>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></div>
          <div className="field"><label>Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="disponivel">Disponível</option><option value="reservado">Reservado</option><option value="em_uso">Em uso</option><option value="em_manutencao">Em manutenção</option><option value="baixado">Baixado</option></select></div>
          <div className="field"><label>Marca</label><input value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} /></div>
          <div className="field"><label>Modelo</label><input value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} /></div>
          <div className="field"><label>Número de série</label><input value={form.numeroSerie} onChange={(e) => setForm({ ...form, numeroSerie: e.target.value })} /></div>
          <div className="field"><label>Localização</label><input value={form.localizacao} onChange={(e) => setForm({ ...form, localizacao: e.target.value })} /></div>
          <div className="field full"><label>Observações</label><textarea rows={3} value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></div>
          <div className="field full"><label>Foto</label><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { setFoto(e.target.files?.[0] || null); setFotoExistente(''); }} /><select className="foto-existente" value={fotoExistente} onChange={(e) => { setFotoExistente(e.target.value); setFoto(null); }}><option value="">Manter a foto atual ou sem foto</option>{equipamentosComFoto.map((item) => <option key={item.id} value={item.fotoUrl}>Usar foto de {item.descricao} - {item.patrimonio}</option>)}</select></div>
        </div>
        <div className="edit-actions"><button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button><button className="btn btn-primary" type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alterações'}</button></div>
      </form>
    </div>
  </div>;
}