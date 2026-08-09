// src/App.jsx
// Router principal: rutas públicas (auth) y privadas (app).

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Páginas
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FeedPage     from './pages/FeedPage';
import ProfilePage  from './pages/ProfilePage';
import MyPetsPage   from './pages/MyPetsPage';

// Layout
import Navbar from './components/Navbar';

// ─── Guard de rutas privadas ──────────────────────────────
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
        <p>Cargando PawSocial...</p>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// ─── Guard de rutas públicas (redirige si ya está autenticado) ─
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return !isAuthenticated ? children : <Navigate to="/feed" replace />;
};

// ─── Layout con Navbar para rutas privadas ────────────────
const AppLayout = ({ children }) => (
  <div className="app-layout">
    <Navbar />
    <main className="app-content">
      <div className="app-content-inner">{children}</div>
    </main>
  </div>
);

export default function App() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Rutas privadas */}
      <Route path="/feed" element={
        <PrivateRoute>
          <AppLayout><FeedPage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/profile" element={
        <PrivateRoute>
          <AppLayout><ProfilePage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/profile/:userId" element={
        <PrivateRoute>
          <AppLayout><ProfilePage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/pets" element={
        <PrivateRoute>
          <AppLayout><MyPetsPage /></AppLayout>
        </PrivateRoute>
      } />

      {/* Ruta raíz → feed */}
      <Route path="/" element={<Navigate to="/feed" replace />} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/feed" replace />} />
    </Routes>
  );
}
