// src/services/api.js
// Capa de servicio centralizada: todas las llamadas HTTP a la API backend.
// Principio de abstracción: los componentes no saben cómo se hace la petición.

import axios from 'axios';

// La URL base usa el proxy de Vite en desarrollo (/api → localhost:5000/api)
const axiosInstance = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// ─── Interceptor de request: adjuntar JWT automáticamente ─
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pawsocial_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Interceptor de response: manejo de errores globales ──
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Error de conexión con el servidor.';

    // Si el token expiró, limpiar sesión local
    if (error.response?.status === 401) {
      localStorage.removeItem('pawsocial_token');
      localStorage.removeItem('pawsocial_user');
    }

    return Promise.reject(new Error(message));
  }
);

// ═══ Auth ════════════════════════════════════════════════
export const authAPI = {
  register: (data) => axiosInstance.post('/auth/register', data),
  login: (data) => axiosInstance.post('/auth/login', data),
  getMe: () => axiosInstance.get('/auth/me'),
};

// ═══ Pets ════════════════════════════════════════════════
export const petsAPI = {
  getMyPets: () => axiosInstance.get('/pets'),
  getPet: (id) => axiosInstance.get(`/pets/${id}`),
  createPet: (data) => axiosInstance.post('/pets', data),
  updatePet: (id, data) => axiosInstance.put(`/pets/${id}`, data),
  deletePet: (id) => axiosInstance.delete(`/pets/${id}`),
};

// ═══ Posts ═══════════════════════════════════════════════
export const postsAPI = {
  getFeed: (page = 1) => axiosInstance.get(`/posts?page=${page}`),
  createPost: (data) => axiosInstance.post('/posts', data),
  deletePost: (id) => axiosInstance.delete(`/posts/${id}`),
  toggleLike: (id) => axiosInstance.post(`/posts/${id}/like`),
};

// ═══ Users ═══════════════════════════════════════════════
export const usersAPI = {
  getUserProfile: (id) => axiosInstance.get(`/users/${id}`),
  updateProfile: (data) => axiosInstance.put('/users/profile', data),
  downloadReport: () => axiosInstance.get('/users/profile/report', { responseType: 'blob' }),
};

export default axiosInstance;
