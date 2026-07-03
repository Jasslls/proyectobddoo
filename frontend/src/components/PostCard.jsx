// src/components/PostCard.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Formatea fecha relativa
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'Ahora mismo';
  if (mins  < 60) return `Hace ${mins}m`;
  if (hours < 24) return `Hace ${hours}h`;
  if (days  < 7)  return `Hace ${days}d`;
  return new Date(dateStr).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [liked,      setLiked]      = useState(post.isLikedByMe);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [likeLoading, setLikeLoading] = useState(false);
  const [deleting,   setDeleting]   = useState(false);

  const isOwner = user?._id === post.author?._id;

  const handleLike = async () => {
    if (likeLoading) return;
    // Optimistic update
    setLiked((prev) => !prev);
    setLikesCount((prev) => (liked ? prev - 1 : prev + 1));
    setLikeLoading(true);
    try {
      const res = await postsAPI.toggleLike(post._id);
      setLiked(res.data.liked);
      setLikesCount(res.data.likesCount);
    } catch {
      // Revertir si falla
      setLiked((prev) => !prev);
      setLikesCount((prev) => (liked ? prev + 1 : prev - 1));
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Eliminar esta publicación?')) return;
    setDeleting(true);
    try {
      await postsAPI.deletePost(post._id);
      onDelete?.(post._id);
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  return (
    <article className="post-card">
      {/* Header */}
      <div className="post-header">
        <img
          src={post.author?.avatar}
          alt={post.author?.username}
          className="avatar avatar-md avatar-gradient"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate(`/profile/${post.author?._id}`)}
          onError={(e) => {
            e.target.src = `https://api.dicebear.com/8.x/adventurer/svg?seed=${post.author?.username}`;
          }}
        />
        <div className="post-author-info">
          <div className="post-author-name">
            <span
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/profile/${post.author?._id}`)}
            >
              {post.author?.username}
            </span>
            {post.pet && (
              <span className="post-pet-badge">
                {post.pet.speciesEmoji || '🐾'} {post.pet.name}
              </span>
            )}
          </div>
          <div className="post-time">{timeAgo(post.createdAt)}</div>
        </div>

        {/* Botón eliminar (solo dueño) */}
        {isOwner && (
          <button
            className="btn-icon"
            onClick={handleDelete}
            disabled={deleting}
            title="Eliminar publicación"
            style={{ color: '#ff6060', marginLeft: 'auto' }}
          >
            {deleting ? '⏳' : '🗑️'}
          </button>
        )}
      </div>

      {/* Contenido */}
      <div className="post-content">{post.content}</div>

      {/* Imagen */}
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt="Imagen del post"
          className="post-image"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      )}

      {/* Acciones */}
      <div className="post-actions">
        <button
          className={`btn-like${liked ? ' liked' : ''}`}
          onClick={handleLike}
          disabled={likeLoading}
        >
          <span className="paw-icon">🐾</span>
          <span>{likesCount > 0 ? likesCount : ''}</span>
          <span>{liked ? 'Te gustó' : 'Me gusta'}</span>
        </button>
      </div>
    </article>
  );
}
