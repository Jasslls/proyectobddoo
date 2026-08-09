import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/feed',    icon: '🏠', label: 'Feed' },
  { to: '/pets',    icon: '🐾', label: 'Mis Mascotas' },
  { to: '/profile', icon: '👤', label: 'Mi Perfil' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="navbar-logo">
        <span className="navbar-logo-icon">🐾</span>
        <span className="navbar-logo-text">PawSocial</span>
      </div>

      {/* Links de navegación */}
      <div className="nav-links">
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-link-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </div>

      {/* Usuario actual + logout + theme toggle */}
      {user && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className="btn btn-ghost"
            onClick={toggleTheme}
            style={{ width: '100%', justifyContent: 'center' }}
            title={`Cambiar a modo ${theme === 'light' ? 'oscuro' : 'claro'}`}
          >
            {theme === 'light' ? '🌙 Modo Oscuro' : '☀️ Modo Claro'}
          </button>

          <div
            className="navbar-user"
            onClick={() => navigate('/profile')}
            title="Ver perfil"
            style={{ marginTop: 0 }}
          >
            <img
              src={user.avatar}
              alt={user.username}
              className="avatar avatar-sm"
              onError={(e) => {
                e.target.src = `https://api.dicebear.com/8.x/adventurer/svg?seed=${user.username}`;
              }}
            />
            <div className="navbar-user-info">
              <div className="navbar-username">{user.username}</div>
              <div className="navbar-user-handle">@{user.username}</div>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
            style={{ width: '100%', marginTop: '8px', justifyContent: 'center' }}
          >
            🚪 Cerrar sesión
          </button>
        </div>
      )}
    </nav>
  );
}
