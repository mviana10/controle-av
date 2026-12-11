import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Icons } from './components/Icons';
import Dashboard from './pages/Dashboard';
import Equipamentos from './pages/Equipamentos';
import Programacoes from './pages/Programacoes';
import NovaProgramacao from './pages/NovaProgramacao';
import Separacao from './pages/Separacao';
import Retorno from './pages/Retorno';
import Inventario from './pages/Inventario';
import Manutencao from './pages/Manutencao';
import Historico from './pages/Historico';
import Login from './pages/Login';
import Configuracoes from './pages/Configuracoes';
import { encerrarSessao, obterSessao } from './auth';

const menuItems = [
  { to: '/', label: 'Dashboard', end: true, icon: Icons.dashboard },
  { to: '/equipamentos', label: 'Equipamentos', icon: Icons.equipamentos },
  { to: '/programacoes', label: 'Programações', icon: Icons.programacoes },
  { to: '/separacao', label: 'Saída / Separação', icon: Icons.separacao },
  { to: '/retorno', label: 'Retorno / Checklist', icon: Icons.retorno },
  { to: '/inventario', label: 'Inventário', icon: Icons.inventario },
  { to: '/manutencao', label: 'Manutenção', icon: Icons.manutencao },
  { to: '/historico', label: 'Histórico', icon: Icons.historico },
  { to: '/configuracoes', label: 'Configurações', icon: Icons.wrench },
];

export default function App() {
  const [menuAberto, setMenuAberto] = useState(false);
  const sessao = obterSessao();
  const itensVisiveis = menuItems.filter((item) => item.to !== '/configuracoes' || sessao?.usuario.perfil === 'administrador');

  function sair() {
    encerrarSessao();
    window.location.href = '/login';
  }

  useEffect(() => {
    const fecharComEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuAberto(false);
    };

    window.addEventListener('keydown', fecharComEsc);
    return () => window.removeEventListener('keydown', fecharComEsc);
  }, []);

  return (
    <BrowserRouter>
      {!sessao ? <Routes><Route path="*" element={<Login />} /></Routes> :
      <div className="app-shell">
        <header className="mobile-header">
          <div className="brand brand-mobile">
            <div className="logo">AV</div>
            <div>
              <div className="name">CONTROLE AV</div>
              <div className="sub">SESC - CASA VERDE</div>
            </div>
          </div>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuAberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            <span />
            <span />
            <span />
          </button>
        </header>

        {menuAberto && (
          <button
            type="button"
            className="menu-backdrop"
            aria-label="Fechar menu"
            onClick={() => setMenuAberto(false)}
          />
        )}

        <aside className={`sidebar ${menuAberto ? 'is-open' : ''}`}>
          <div className="brand">
            <div className="logo">AV</div>
            <div>
              <div className="name">CONTROLE AV</div>
              <div className="sub">SESC - CASA VERDE</div>
            </div>
          </div>
          <nav id="menu-principal" className="menu" aria-label="Navegação principal">
            {itensVisiveis.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={() => setMenuAberto(false)}
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="menu-logout" onClick={sair}>
            <span aria-hidden="true">↪</span>
            Sair
          </button>
          <div className="sidebar-footer">Depósito Central de AV<br />Leitor de código de barras ativo</div>
        </aside>

        <main className="main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/equipamentos" element={<Equipamentos />} />
            <Route path="/programacoes" element={<Programacoes />} />
            <Route path="/programacoes/nova" element={<NovaProgramacao />} />
            <Route path="/separacao" element={<Separacao />} />
            <Route path="/retorno" element={<Retorno />} />
            <Route path="/inventario" element={<Inventario />} />
            <Route path="/manutencao" element={<Manutencao />} />
            <Route path="/historico" element={<Historico />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
          </Routes>
        </main>
      </div>}
    </BrowserRouter>
  );
}
