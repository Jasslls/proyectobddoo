// src/components/EditPetModal.jsx
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { petsAPI } from '../services/api';

const SPECIES_OPTIONS = [
  { value: 'perro',  label: '🐕 Perro'  },
  { value: 'gato',   label: '🐈 Gato'   },
  { value: 'conejo', label: '🐇 Conejo' },
  { value: 'pájaro', label: '🦜 Pájaro' },
  { value: 'pez',    label: '🐠 Pez'    },
  { value: 'reptil', label: '🦎 Reptil' },
  { value: 'otro',   label: '🐾 Otro'   },
];

export default function EditPetModal({ pet, onClose, onUpdated }) {
  const [form, setForm] = useState({
    name: pet.name,
    species: pet.species,
    breed: pet.breed || '',
    age: pet.age !== null ? pet.age : '',
    description: pet.description || '',
    avatar: pet.avatar || '',
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.species) {
      setError('El nombre y la especie son obligatorios.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        age: form.age !== '' ? Number(form.age) : undefined,
        avatar: form.avatar.trim() || undefined,
      };
      const res = await petsAPI.updatePet(pet._id, payload);
      onUpdated?.(res.data.pet);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Editar a {pet.name} 🐾</h2>
          <button className="btn-icon" onClick={onClose} style={{ fontSize: '1.2rem' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Nombre */}
          <div className="form-group">
            <label className="form-label">Nombre *</label>
            <input
              type="text"
              name="name"
              className="form-input"
              value={form.name}
              onChange={handleChange}
              maxLength={50}
              autoFocus
            />
          </div>

          {/* Especie */}
          <div className="form-group">
            <label className="form-label">Especie *</label>
            <select
              name="species"
              className="form-input"
              value={form.species}
              onChange={handleChange}
            >
              <option value="">— Selecciona una especie —</option>
              {SPECIES_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Raza y Edad en fila */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Raza</label>
              <input
                type="text"
                name="breed"
                className="form-input"
                value={form.breed}
                onChange={handleChange}
                maxLength={60}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Edad (años)</label>
              <input
                type="number"
                name="age"
                className="form-input"
                min={0}
                max={100}
                value={form.age}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Descripción */}
          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea
              name="description"
              className="form-input"
              value={form.description}
              onChange={handleChange}
              maxLength={300}
              rows={3}
            />
          </div>

          {/* Avatar URL */}
          <div className="form-group">
            <label className="form-label">URL de foto</label>
            <input
              type="url"
              name="avatar"
              className="form-input"
              value={form.avatar}
              onChange={handleChange}
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          {/* Botones */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ flex: 2, justifyContent: 'center' }}
            >
              {loading ? '⏳ Guardando...' : '💾 Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
