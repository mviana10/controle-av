import { useEffect, useState } from 'react';
import { api, urlFoto } from '../api/client';
import EquipamentoModal from '../components/EquipamentoModal';
import { obterSessao } from '../auth';

export default function Equipamentos() {
  const podeAlterar = obterSessao()?.usuario.perfil !== 'consulta';
  const [lista, setLista] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('');
  const [scan, setScan] = useState('');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [equipamentoAberto, setEquipamentoAberto] = useState<number | null>(null);
  const [visualizacao, setVisualizacao] = useState<'cards' | 'lista'>('cards');

  const [novo, setNovo] = useState({
    codigoBarras: '',
    patrimonio: '',
    descricao: '',
    categoriaId: '',
    marca: '',
    modelo: '',
    numeroSerie: '',
    localizacao: '',
    observacoes: '',
  });
  const [fotoArquivo, setFotoArquivo] = useState<File | null>(null);
  const [fotoExistente, setFotoExistente] = useState('');
  const [fotoPreview, setFotoPreview] = useState('');
  const [enviando, setEnviando] = useState(false);

  function carregar() {
    api
      .listarEquipamentos({
        busca: busca || undefined,
        categoriaId: categoriaFiltro ? Number(categoriaFiltro) : undefined,
        status: statusFiltro || undefined,
      })
      .then(setLista)
      .catch((e) => setErro(e.message));
  }

  useEffect(() => {
    carregar();
    api.listarCategorias().then(setCategorias).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriaFiltro, statusFiltro]);

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scan) return;
    try {
      setErro('');
      const equip = await api.buscarEquipamentoPorCodigo(scan);
      setScan('');
      setEquipamentoAberto(equip.id);
    } catch (e: any) {
      setErro(e.message);
    }
  }

  function handleFotoSelecionada(file: File | null) {
    setFotoArquivo(file);
    if (file) {
      setFotoExistente('');
      setFotoPreview(URL.createObjectURL(file));
    }
    else setFotoPreview('');
  }

  async function handleCriar(e: React.FormEvent) {
    e.preventDefault();
    try {
      setErro('');
      setEnviando(true);
      let fotoUrl: string | undefined = fotoExistente || undefined;
      if (fotoArquivo) {
        const resultado = await api.uploadFoto(fotoArquivo);
        fotoUrl = resultado.url;
      }
      await api.criarEquipamento({
        ...novo,
        categoriaId: novo.categoriaId ? Number(novo.categoriaId) : undefined,
        fotoUrl,
      });
      setMostrarForm(false);
      setNovo({
        codigoBarras: '', patrimonio: '', descricao: '', categoriaId: '',
        marca: '', modelo: '', numeroSerie: '', localizacao: '', observacoes: '',
      });
      handleFotoSelecionada(null);
      setFotoExistente('');
      setMsg('Equipamento cadastrado com sucesso.');
      carregar();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1>Equipamentos</h1>
          <div className="crumbs">Cadastro e consulta por código de barras</div>
        </div>
        {podeAlterar && <button className="btn btn-secondary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? 'Cancelar' : '+ Novo Equipamento'}
        </button>}
      </div>

      {erro && <div className="error">{erro}</div>}
      {msg && <div className="success-msg">{msg}</div>}

      <form onSubmit={handleScan} className="scan-bar">
        <div className="scan-ico">🔍</div>
        <div className="scan-bar-inner">
          <input
            placeholder="Escaneie o código de barras ou digite o patrimônio..."
            value={scan}
            onChange={(e) => setScan(e.target.value)}
            autoFocus
          />
          <div className="hint">Enter confirma a leitura e abre o item — leitor USB/Bluetooth funciona como teclado</div>
        </div>
      </form>

      {mostrarForm && podeAlterar && (
        <form onSubmit={handleCriar} className="card" style={{ marginBottom: 16, maxWidth: 640 }}>
          <div className="section-title">Novo Equipamento</div>

          <div className="foto-upload">
            <div className="preview ph">
              {fotoPreview ? <img src={fotoPreview} alt="Pré-visualização" /> : <span>📷</span>}
            </div>
            <div>
              <label style={{ marginBottom: 4 }}>Foto do equipamento</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleFotoSelecionada(e.target.files?.[0] || null)}
              />
              <select className="foto-existente" value={fotoExistente} onChange={(e) => { setFotoExistente(e.target.value); setFotoArquivo(null); setFotoPreview(e.target.value ? urlFoto(e.target.value) || '' : ''); }}>
                <option value="">Ou selecione uma foto já cadastrada</option>
                {lista.filter((item) => item.fotoUrl).map((item) => <option key={item.id} value={item.fotoUrl}>{item.descricao} - {item.patrimonio}</option>)}
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label>Código de Barras</label>
              <input required value={novo.codigoBarras} onChange={(e) => setNovo({ ...novo, codigoBarras: e.target.value })} />
            </div>
            <div className="field">
              <label>Patrimônio</label>
              <input required value={novo.patrimonio} onChange={(e) => setNovo({ ...novo, patrimonio: e.target.value })} />
            </div>
            <div className="field full">
              <label>Descrição</label>
              <input required value={novo.descricao} onChange={(e) => setNovo({ ...novo, descricao: e.target.value })} />
            </div>
            <div className="field">
              <label>Categoria</label>
              <select value={novo.categoriaId} onChange={(e) => setNovo({ ...novo, categoriaId: e.target.value })}>
                <option value="">Selecione</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Localização</label>
              <input value={novo.localizacao} onChange={(e) => setNovo({ ...novo, localizacao: e.target.value })} />
            </div>
            <div className="field">
              <label>Marca</label>
              <input value={novo.marca} onChange={(e) => setNovo({ ...novo, marca: e.target.value })} />
            </div>
            <div className="field">
              <label>Modelo</label>
              <input value={novo.modelo} onChange={(e) => setNovo({ ...novo, modelo: e.target.value })} />
            </div>
            <div className="field">
              <label>Número de Série</label>
              <input value={novo.numeroSerie} onChange={(e) => setNovo({ ...novo, numeroSerie: e.target.value })} />
            </div>
            <div className="field full">
              <label>Observações</label>
              <textarea rows={2} value={novo.observacoes} onChange={(e) => setNovo({ ...novo, observacoes: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={enviando}>
            {enviando ? 'Salvando...' : 'Salvar'}
          </button>
        </form>
      )}

      <div className="filters-bar">
        <input
          style={{ width: 220 }}
          placeholder="Buscar por nome, patrimônio ou código..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && carregar()}
        />
        <select value={categoriaFiltro} onChange={(e) => setCategoriaFiltro(e.target.value)}>
          <option value="">Categoria: Todas</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        <select value={statusFiltro} onChange={(e) => setStatusFiltro(e.target.value)}>
          <option value="">Status: Todos</option>
          <option value="disponivel">Disponível</option>
          <option value="reservado">Reservado</option>
          <option value="em_uso">Em Uso</option>
          <option value="em_manutencao">Em Manutenção</option>
          <option value="baixado">Baixado</option>
        </select>
        <button className="btn btn-ghost" onClick={carregar}>Buscar</button>
      </div>

      <div className="eq-view-toolbar">
        <span className="eq-results-count">{lista.length} equipamento{lista.length === 1 ? '' : 's'}</span>
        <div className="view-toggle" role="group" aria-label="Visualização dos equipamentos">
          <button type="button" className={visualizacao === 'cards' ? 'active' : ''} onClick={() => setVisualizacao('cards')} title="Visualização em cards">▦ Cards</button>
          <button type="button" className={visualizacao === 'lista' ? 'active' : ''} onClick={() => setVisualizacao('lista')} title="Visualização em lista">☷ Lista</button>
        </div>
      </div>

      {visualizacao === 'cards' ? <div className="eq-grid">
        {lista.map((e) => (
          <div key={e.id} className="card eq-card" onClick={() => setEquipamentoAberto(e.id)}>
            {e.fotoUrl ? <img className="eq-photo" src={urlFoto(e.fotoUrl)} alt={e.descricao} /> : <div className="eq-photo ph">📦</div>}
            <div className="eq-body">
              <div className="eq-name">{e.descricao}</div>
              <div className="eq-meta">{e.categoria?.nome || 'Sem categoria'}</div>
              <div className="eq-foot">
                <span className="eq-pat">{e.patrimonio}</span>
                <span className={`badge ${e.status}`}>{e.status.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        ))}
      </div> : <div className="card eq-list-wrap"><table className="eq-list"><thead><tr><th>Equipamento</th><th>Patrimônio</th><th>Categoria</th><th>Localização</th><th>Status</th></tr></thead><tbody>{lista.map((e) => <tr key={e.id} onClick={() => setEquipamentoAberto(e.id)}><td><div className="eq-list-name">{e.descricao}</div><small>{e.marca || 'Sem marca'}{e.modelo ? ` · ${e.modelo}` : ''}</small></td><td>{e.patrimonio}</td><td>{e.categoria?.nome || 'Sem categoria'}</td><td>{e.localizacao || '—'}</td><td><span className={`badge ${e.status}`}>{e.status.replace('_', ' ')}</span></td></tr>)}</tbody></table></div>}
      {lista.length === 0 && <div className="card eq-empty">Nenhum equipamento encontrado.</div>}

      {equipamentoAberto && (
        <EquipamentoModal id={equipamentoAberto} onClose={() => setEquipamentoAberto(null)} />
      )}
    </div>
  );
}
