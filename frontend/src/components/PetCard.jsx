// src/components/PetCard.jsx
import { useState } from 'react';
import { petsAPI } from '../services/api';
import EditPetModal from './EditPetModal';

const SPECIES_EMOJI = {
  perro: '🐕', gato: '🐈', conejo: '🐇',
  pájaro: '🦜', pez: '🐠', reptil: '🦎', otro: '🐾',
};

export default function PetCard({ pet: initialPet, onDeleted, onUpdated, readonly = false }) {
  const [pet, setPet] = useState(initialPet);
  const [deleting, setDeleting] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const handleUpdate = (updatedPet) => {
    setPet(updatedPet);
    onUpdated?.(updatedPet);
  };

  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar a ${pet.name}? También se eliminarán sus publicaciones.`)) return;
    setDeleting(true);
    try {
      await petsAPI.deletePet(pet._id);
      onDeleted?.(pet._id);
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  const emoji = SPECIES_EMOJI[pet.species] || '🐾';

  return (
    <div className="pet-card">
      {/* Avatar */}
      <div className="pet-avatar-wrap">
        <img
          src={pet.avatar}
          alt={pet.name}
          className="pet-avatar"
          onError={(e) => {
            e.target.src = `https://api.dicebear.com/8.x/fun-emoji/svg?seed=${pet.name}`;
          }}
        />
        <span className="pet-species-badge">{emoji}</span>
      </div>

      {/* Info */}
      <div className="pet-name">{pet.name}</div>
      <div className="pet-breed">{pet.breed || 'Raza mixta'}</div>

      <div className="pet-info-row">
        <span className="badge badge-species">{pet.species}</span>
        {pet.age !== null && pet.age !== undefined && (
          <span className="badge badge-primary">{pet.age} años</span>
        )}
      </div>

      {pet.description && (
        <p style={{
          fontSize: '0.75rem', color: 'var(--text-secondary)',
          marginBottom: '12px', lineHeight: 1.5,
          overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        }}>
          {pet.description}
        </p>
      )}

      {/* Acciones (solo si no es readonly) */}
      {!readonly && (
        <div className="pet-actions">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setShowEdit(true)}
            disabled={deleting}
          >
            ✏️ Editar
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? '⏳' : '🗑️'} Eliminar
          </button>
        </div>
      )}

      {showEdit && (
        <EditPetModal
          pet={pet}
          onClose={() => setShowEdit(false)}
          onUpdated={handleUpdate}
        />
      )}
    </div>
  );
}
