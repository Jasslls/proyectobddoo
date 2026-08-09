// src/pages/MyPetsPage.jsx
// Página de gestión de mascotas del usuario autenticado.

import { useState, useEffect } from 'react';
import { petsAPI } from '../services/api';
import PetCard    from '../components/PetCard';
import AddPetModal from '../components/AddPetModal';

export default function MyPetsPage() {
  const [pets,      setPets]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [showModal, setShowModal] = useState(false);

  const loadPets = async () => {
    try {
      setLoading(true);
      const res = await petsAPI.getMyPets();
      setPets(res.data.pets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPets(); }, []);

  const handlePetAdded = (newPet) => {
    setPets((prev) => [newPet, ...prev]);
  };

  const handlePetDeleted = (petId) => {
    setPets((prev) => prev.filter((p) => p._id !== petId));
  };

  return (
    <>
      {/* Header */}
      <div className="feed-header">
        <div>
          <h1 className="feed-title">
            <span className="text-gradient">Mis Mascotas</span> 🐾
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {pets.length} {pets.length === 1 ? 'mascota registrada' : 'mascotas registradas'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Registrar mascota
        </button>
      </div>

      {/* Contenido */}
      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <p>Cargando tus mascotas...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <span className="empty-state-icon">⚠️</span>
          <p className="empty-state-title">Error al cargar</p>
          <p>{error}</p>
          <button className="btn btn-ghost" onClick={loadPets}>🔄 Reintentar</button>
        </div>
      ) : pets.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🐾</span>
          <p className="empty-state-title">¡Aún no tienes mascotas!</p>
          <p>Registra a tu compañero peludo y comienza a compartir sus aventuras.</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Registrar mi primera mascota
          </button>
        </div>
      ) : (
        <div className="pets-grid">
          {pets.map((pet) => (
            <PetCard
              key={pet._id}
              pet={pet}
              onDeleted={handlePetDeleted}
            />
          ))}
          {/* Tarjeta de añadir */}
          <div
            className="pet-card"
            style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', border: '2px dashed var(--border-medium)',
              background: 'transparent', minHeight: '220px',
              gap: '12px',
            }}
            onClick={() => setShowModal(true)}
          >
            <span style={{ fontSize: '2.5rem' }}>➕</span>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem' }}>
              Registrar mascota
            </span>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <AddPetModal
          onClose={() => setShowModal(false)}
          onAdded={handlePetAdded}
        />
      )}
    </>
  );
}
