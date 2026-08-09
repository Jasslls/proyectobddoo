// src/pages/ProfilePage.jsx
// Perfil de usuario: propio (editable) o ajeno (solo lectura).
// Muestra stats, mascotas y posts del usuario.

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import PetCard from '../components/PetCard';

export default function ProfilePage() {
  const { userId } = useParams(); // undefined = perfil propio
  const { user: authUser, updateLocalUser } = useAuth();

  const targetId = userId || authUser?._id;
  const isOwn = !userId || userId === authUser?._id;

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [posts, setPosts] = useState([]);

  // Edición de perfil
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: '', bio: '', avatar: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [downloading, setDownloading] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await usersAPI.getUserProfile(targetId);
      setProfileData(res.data.user);
      setPosts(res.data.posts || []);
      setEditForm({
        username: res.data.user.username,
        bio: res.data.user.bio || '',
        avatar: res.data.user.avatar || '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetId) loadProfile();
  }, [targetId]);

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const res = await usersAPI.updateProfile(editForm);
      const updated = res.data.user;
      setProfileData(updated);
      updateLocalUser(updated);
      setEditing(false);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      const response = await usersAPI.downloadReport();
      const url = window.URL.createObjectURL(response.data || response);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte-${profileData.username}.docx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert('Error al descargar el reporte: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-center">
        <div className="spinner" />
        <p>Cargando perfil...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">⚠️</span>
        <p className="empty-state-title">No se pudo cargar el perfil</p>
        <p>{error}</p>
        <button className="btn btn-ghost" onClick={loadProfile}>🔄 Reintentar</button>
      </div>
    );
  }

  if (!profileData) return null;

  const petCount = profileData.pets?.length ?? 0;
  const postCount = posts.length;

  return (
    <>
      {/* Header del perfil */}
      <div className="profile-header">
        <img
          src={profileData.avatar}
          alt={profileData.username}
          className="avatar avatar-xl avatar-gradient"
          onError={(e) => {
            e.target.src = `https://api.dicebear.com/8.x/adventurer/svg?seed=${profileData.username}`;
          }}
        />
        <div className="profile-info">
          <div className="profile-username">{profileData.username}</div>
          <div className="profile-handle">@{profileData.username}</div>
          {profileData.bio && (
            <div className="profile-bio">{profileData.bio}</div>
          )}
          <div className="profile-stats">
            <div className="stat">
              <div className="stat-value">{postCount}</div>
              <div className="stat-label">Posts</div>
            </div>
            <div className="stat">
              <div className="stat-value">{petCount}</div>
              <div className="stat-label">Mascotas</div>
            </div>
          </div>
        </div>

        {/* Botón editar y descargar reporte (solo perfil propio) */}
        {isOwn && !editing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignSelf: 'flex-start' }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing(true)}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              ✏️ Editar
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleDownloadReport}
              disabled={downloading}
              style={{ width: '100%', justifyContent: 'center', gap: '4px' }}
            >
              {downloading ? '⏳ Descargando...' : '📝 Descargar reporte'}
            </button>
          </div>
        )}
      </div>

      {/* Formulario de edición */}
      {editing && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Editar perfil</h3>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Nombre de usuario</label>
              <input
                type="text"
                className="form-input"
                value={editForm.username}
                onChange={(e) => setEditForm((p) => ({ ...p, username: e.target.value }))}
                maxLength={30}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <input
                type="text"
                className="form-input"
                value={editForm.bio}
                onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))}
                maxLength={200}
                placeholder="Cuéntanos algo de ti..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">URL de avatar</label>
              <input
                type="url"
                className="form-input"
                value={editForm.avatar}
                onChange={(e) => setEditForm((p) => ({ ...p, avatar: e.target.value }))}
                placeholder="https://..."
              />
            </div>
            {saveError && <div className="auth-error">{saveError}</div>}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setEditing(false)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
                style={{ flex: 2, justifyContent: 'center' }}
              >
                {saving ? '⏳ Guardando...' : '💾 Guardar cambios'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mascotas del usuario */}
      {petCount > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <div className="section-title">🐾 Mascotas</div>
          <div className="pets-grid">
            {profileData.pets.map((pet) => (
              <PetCard key={pet._id} pet={pet} readonly={!isOwn} />
            ))}
          </div>
        </div>
      )}

      {/* Posts del usuario */}
      <div>
        <div className="section-title">📸 Publicaciones</div>
        {posts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📭</span>
            <p className="empty-state-title">Sin publicaciones aún</p>
            <p style={{ fontSize: '0.875rem' }}>
              {isOwn ? '¡Comparte el primer momento de tu mascota!' : 'Este usuario no ha publicado nada todavía.'}
            </p>
          </div>
        ) : (
          <div className="feed-posts">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={handlePostDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
