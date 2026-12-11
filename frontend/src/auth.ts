export type PerfilUsuario = 'administrador' | 'tecnico' | 'consulta';

export type Sessao = {
  accessToken: string;
  usuario: { id: number; nome: string; email: string; perfil: PerfilUsuario };
};

const CHAVE_SESSAO = 'sesc-av-sessao';

export function obterSessao(): Sessao | null {
  try {
    const valor = localStorage.getItem(CHAVE_SESSAO);
    return valor ? JSON.parse(valor) : null;
  } catch {
    return null;
  }
}

export function salvarSessao(sessao: Sessao) {
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
}

export function encerrarSessao() {
  localStorage.removeItem(CHAVE_SESSAO);
}
