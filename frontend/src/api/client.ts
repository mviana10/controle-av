export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
import { obterSessao } from '../auth';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const sessao = obterSessao();
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...(sessao ? { Authorization: `Bearer ${sessao.accessToken}` } : {}) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Erro ${res.status} ao chamar ${path}`);
  }
  return res.json();
}

/** Monta a URL completa de uma foto salva (fotoUrl vem relativa, ex.: "/uploads/xyz.jpg"). */
export function urlFoto(fotoUrl?: string | null) {
  if (!fotoUrl) return undefined;
  return fotoUrl.startsWith('http') ? fotoUrl : `${API_URL}${fotoUrl}`;
}

export const api = {
  login: (dados: { login: string; senha: string }) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(dados) }),
  listarUsuarios: () => request<any[]>('/usuarios'),
  criarUsuario: (dto: { nome: string; login: string; senha: string; perfil: string }) => request<any>('/usuarios', { method: 'POST', body: JSON.stringify(dto) }),
  atualizarUsuario: (id: number, dto: { nome: string; login: string; senha: string; perfil: string }) => request<any>(`/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
  resumoRelatorios: () => request<any>('/relatorios/resumo'),
  atualizarEquipamento: (id: number, dto: any) => request<any>(`/equipamentos/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
  // Equipamentos
  listarEquipamentos: (params: { categoriaId?: number; status?: string; busca?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.categoriaId) qs.set('categoriaId', String(params.categoriaId));
    if (params.status) qs.set('status', params.status);
    if (params.busca) qs.set('busca', params.busca);
    return request<any[]>(`/equipamentos?${qs.toString()}`);
  },
  buscarEquipamentoPorCodigo: (codigo: string) =>
    request<any>(`/equipamentos/scan/${encodeURIComponent(codigo)}`),
  buscarEquipamentoPorId: (id: number) => request<any>(`/equipamentos/${id}`),
  criarEquipamento: (dto: any) =>
    request<any>('/equipamentos', { method: 'POST', body: JSON.stringify(dto) }),
  uploadFoto: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('foto', file);
    const sessao = obterSessao();
    const res = await fetch(`${API_URL}/api/equipamentos/upload-foto`, {
      method: 'POST',
      body: formData,
      headers: sessao ? { Authorization: `Bearer ${sessao.accessToken}` } : undefined,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || 'Falha ao enviar a foto');
    }
    return res.json();
  },
  indicadores: () => request<any>('/equipamentos/indicadores'),

  // Categorias
  listarCategorias: () => request<any[]>('/categorias'),

  // Programações
  listarProgramacoes: (status?: string) =>
    request<any[]>(`/programacoes${status ? `?status=${status}` : ''}`),
  buscarProgramacao: (id: number) => request<any>(`/programacoes/${id}`),
  buscarProgramacaoPorNumero: (numero: string) =>
    request<any>(`/programacoes/numero/${encodeURIComponent(numero)}`),
  criarProgramacao: (dto: any) =>
    request<any>('/programacoes', { method: 'POST', body: JSON.stringify(dto) }),
  atualizarProgramacao: (id: number, dto: any) =>
    request<any>(`/programacoes/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
  excluirProgramacao: (id: number) => request<any>(`/programacoes/${id}`, { method: 'DELETE' }),
  listarTiposProgramacao: () => request<any[]>('/tipos-programacao'),
  criarTipoProgramacao: (nome: string) =>
    request<any>('/tipos-programacao', { method: 'POST', body: JSON.stringify({ nome }) }),
  atualizarTipoProgramacao: (id: number, nome: string) =>
    request<any>(`/tipos-programacao/${id}`, { method: 'PATCH', body: JSON.stringify({ nome }) }),

  // Movimentações (saída/retorno)
  pendentesRetorno: (programacaoId: number) =>
    request<any[]>(`/movimentacoes/pendentes?programacaoId=${programacaoId}`),
  registrarSaida: (dto: any) =>
    request<any>('/movimentacoes/saida', { method: 'POST', body: JSON.stringify(dto) }),
  registrarRetorno: (movimentacaoId: number, dto: any) =>
    request<any>(`/movimentacoes/${movimentacaoId}/retorno`, {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  // Manutenção
  listarManutencoes: (params: { status?: string; equipamentoId?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.equipamentoId) qs.set('equipamentoId', String(params.equipamentoId));
    return request<any[]>(`/manutencoes?${qs.toString()}`);
  },
  criarManutencao: (dto: any) =>
    request<any>('/manutencoes', { method: 'POST', body: JSON.stringify(dto) }),
  concluirManutencao: (id: number, dto: any) =>
    request<any>(`/manutencoes/${id}/concluir`, { method: 'PATCH', body: JSON.stringify(dto) }),

  // Inventário
  iniciarInventario: (dto: any) =>
    request<any>('/inventarios', { method: 'POST', body: JSON.stringify(dto) }),
  buscarInventario: (id: number) => request<any>(`/inventarios/${id}`),
  lerInventario: (id: number, codigo: string) =>
    request<any>(`/inventarios/${id}/ler/${encodeURIComponent(codigo)}`, { method: 'POST' }),
  finalizarInventario: (id: number) =>
    request<any>(`/inventarios/${id}/finalizar`, { method: 'PATCH' }),

  // Histórico
  listarHistorico: (params: { equipamentoId?: number; programacaoId?: number; dataInicio?: string; dataFim?: string; tipo?: string; usuarioId?: number; busca?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.equipamentoId) qs.set('equipamentoId', String(params.equipamentoId));
    if (params.programacaoId) qs.set('programacaoId', String(params.programacaoId));
    if (params.dataInicio) qs.set('dataInicio', params.dataInicio);
    if (params.dataFim) qs.set('dataFim', params.dataFim);
    if (params.tipo) qs.set('tipo', params.tipo);
    if (params.usuarioId) qs.set('usuarioId', String(params.usuarioId));
    if (params.busca) qs.set('busca', params.busca);
    return request<any[]>(`/historico?${qs.toString()}`);
  },
};
