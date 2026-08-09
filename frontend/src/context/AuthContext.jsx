// src/context/AuthContext.jsx
// Contexto global de autenticación. Provee estado del usuario y helpers de auth
// a toda la aplicación usando React Context + hooks.

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'pawsocial_token';
const USER_KEY  = 'pawsocial_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  // ─── Persistir y validar sesión al montar ───────────────
  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem(USER_KEY);
      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Validar el token contra el servidor silenciosamente
          await refreshUser();
        } catch {
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [/* Solo al montar */]);

  // ─── Helpers de autenticación ─────────────────────────
  const saveSession = (newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const register = useCallback(async (formData) => {
    const res = await authAPI.register(formData);
    saveSession(res.data.token, res.data.user);
    return res;
  }, []);

  const login = useCallback(async (formData) => {
    const res = await authAPI.login(formData);
    saveSession(res.data.token, res.data.user);
    return res;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Actualizar el usuario en contexto (después de editar perfil)
  const refreshUser = useCallback(async () => {
    try {
      const res = await authAPI.getMe();
      const updated = res.data.user;
      setUser(updated);
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    } catch {
      logout();
    }
  }, [logout]);

  const updateLocalUser = useCallback((updatedFields) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user && !!token,
    register,
    login,
    logout,
    refreshUser,
    updateLocalUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook personalizado para consumir el contexto
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return ctx;
};

export default AuthContext;
