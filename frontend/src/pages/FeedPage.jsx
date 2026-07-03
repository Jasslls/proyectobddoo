// src/pages/FeedPage.jsx
// Feed global cronológico con paginación y botón de crear post.

import { useState, useEffect, useCallback } from 'react';
import { postsAPI } from '../services/api';
import { useAuth }  from '../context/AuthContext';
import PostCard          from '../components/PostCard';
import CreatePostModal   from '../components/CreatePostModal';

export default function FeedPage() {
  const { user } = useAuth();

  const [posts,       setPosts]       = useState([]);
  const [pagination,  setPagination]  = useState(null);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error,       setError]       = useState('');
  const [showModal,   setShowModal]   = useState(false);

  // ─── Cargar feed ──────────────────────────────────────
  const loadFeed = useCallback(async (pageNum = 1, append = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await postsAPI.getFeed(pageNum);
      const { posts: newPosts, pagination: newPagination } = res.data;

      setPosts((prev) => append ? [...prev, ...newPosts] : newPosts);
      setPagination(newPagination);
      setPage(pageNum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(1);
  }, [loadFeed]);

  // ─── Handler: nuevo post creado ───────────────────────
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  // ─── Handler: post eliminado ──────────────────────────
  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <>
      {/* Header */}
      <div className="feed-header">
        <div>
          <h1 className="feed-title">
            <span className="text-gradient">Feed</span> 🐾
          </h1>
          {pagination && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {pagination.totalPosts} publicaciones en PawSocial
            </p>
          )}
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          ✏️ Publicar
        </button>
      </div>

      {/* Caja de publicar rápida */}
      <div
        className="card"
        style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          marginBottom: '24px', cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onClick={() => setShowModal(true)}
      >
        <img
          src={user?.avatar}
          alt={user?.username}
          className="avatar avatar-md avatar-gradient"
          onError={(e) => {
            e.target.src = `https://api.dicebear.com/8.x/adventurer/svg?seed=${user?.username}`;
          }}
        />
        <div
          className="form-input"
          style={{ flex: 1, cursor: 'pointer', color: 'var(--text-muted)' }}
        >
          ¿Qué está haciendo tu peludo hoy? 🐾
        </div>
      </div>

      {/* Estado de carga */}
      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <p>Cargando el feed...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <span className="empty-state-icon">⚠️</span>
          <p className="empty-state-title">Error al cargar el feed</p>
          <p style={{ fontSize: '0.875rem' }}>{error}</p>
          <button className="btn btn-ghost" onClick={() => loadFeed(1)}>
            🔄 Reintentar
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🐾</span>
          <p className="empty-state-title">¡El feed está vacío!</p>
          <p>Sé el primero en compartir un momento con tu mascota.</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            ✏️ Crear primera publicación
          </button>
        </div>
      ) : (
        <>
          {/* Lista de posts */}
          <div className="feed-posts">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={handlePostDeleted}
              />
            ))}
          </div>

          {/* Cargar más */}
          {pagination?.hasNext && (
            <button
              className="btn btn-ghost load-more"
              onClick={() => loadFeed(page + 1, true)}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>⏳ Cargando...</>
              ) : (
                <>🐾 Ver más publicaciones</>
              )}
            </button>
          )}

          {!pagination?.hasNext && posts.length > 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '24px' }}>
              🐾 Has llegado al final del feed
            </p>
          )}
        </>
      )}

      {/* Modal crear post */}
      {showModal && (
        <CreatePostModal
          onClose={() => setShowModal(false)}
          onCreated={handlePostCreated}
        />
      )}
    </>
  );
}
