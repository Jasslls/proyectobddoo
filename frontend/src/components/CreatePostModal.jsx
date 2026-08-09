// src/components/CreatePostModal.jsx
import { useState, useEffect } from 'react';
import { postsAPI } from '../services/api';
import { petsAPI }  from '../services/api';
import { useAuth }  from '../context/AuthContext';

const SAMPLE_PET_IMAGES = [
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600',
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600',
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600',
  'https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=600',
  'https://images.unsplash.com/photo-1560807707-8cc77767d783?w=600',
  'https://images.unsplash.com/photo-1571566882372-1598d88abd90?w=600',
];

export default function CreatePostModal({ onClose, onCreated }) {
  const { user } = useAuth();

  const [content,     setContent]     = useState('');
  const [imageUrl,    setImageUrl]     = useState('');
  const [selectedPet, setSelectedPet] = useState('');
  const [pets,        setPets]         = useState([]);
  const [loading,     setLoading]      = useState(false);
  const [error,       setError]        = useState('');

  // Cargar mascotas del usuario
  useEffect(() => {
    petsAPI.getMyPets()
      .then((res) => setPets(res.data.pets || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Escribe algo para publicar.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await postsAPI.createPost({
        content: content.trim(),
        imageUrl: imageUrl.trim() || undefined,
        petId:    selectedPet || undefined,
      });
      onCreated?.(res.data.post);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const charsLeft = 500 - content.length;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Nueva publicación</h2>
          <button className="btn-icon" onClick={onClose} style={{ fontSize: '1.2rem' }}>✕</button>
        </div>

        {/* Author preview */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <img
            src={user?.avatar}
            alt={user?.username}
            className="avatar avatar-md avatar-gradient"
          />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user?.username}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Publicando ahora 🐾</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Contenido */}
          <div className="form-group">
            <textarea
              className="form-input"
              placeholder="¿Qué está haciendo tu peludo hoy? 🐾"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={500}
              rows={4}
              autoFocus
            />
            <div style={{
              textAlign: 'right',
              fontSize: '0.75rem',
              color: charsLeft < 50 ? '#ff6060' : 'var(--text-muted)'
            }}>
              {charsLeft} caracteres restantes
            </div>
          </div>

          {/* Mascota */}
          {pets.length > 0 && (
            <div className="form-group">
              <label className="form-label">Etiquetar mascota (opcional)</label>
              <select
                className="form-input"
                value={selectedPet}
                onChange={(e) => setSelectedPet(e.target.value)}
              >
                <option value="">— Sin mascota —</option>
                {pets.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.species})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* URL de imagen */}
          <div className="form-group">
            <label className="form-label">URL de imagen (opcional)</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            {/* Imágenes de muestra */}
            <div style={{ marginTop: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Imágenes de muestra:
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {SAMPLE_PET_IMAGES.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`muestra ${i + 1}`}
                    style={{
                      width: 48, height: 48, objectFit: 'cover',
                      borderRadius: '8px', cursor: 'pointer',
                      border: imageUrl === url ? '2px solid var(--accent-coral)' : '2px solid var(--border-subtle)',
                      transition: 'border-color 0.15s',
                    }}
                    onClick={() => setImageUrl(url)}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Preview imagen seleccionada */}
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Vista previa"
              style={{
                width: '100%', maxHeight: '200px', objectFit: 'cover',
                borderRadius: '12px', border: '1px solid var(--border-subtle)',
              }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          )}

          {error && <div className="auth-error">{error}</div>}

          {/* Botones */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !content.trim()}
              style={{ flex: 2, justifyContent: 'center' }}
            >
              {loading ? '⏳ Publicando...' : '🐾 Publicar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
