// src/pages/Organizations.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllOrganizations, searchOrganizations, deleteOrganization } from "../services/organizationService";
import { getStoredUser } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";
import "./Organizations.css";

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, organization: null });
  const [deleting, setDeleting] = useState(false);
  const user = getStoredUser();

  useEffect(() => {
    loadOrganizations();
  }, [currentPage]);

  const loadOrganizations = async () => {
    try {
      setLoading(true);
      setError(""); // Limpiar errores
      setSuccess(""); // Limpiar mensajes de éxito
      const result = await getAllOrganizations();
      
      if (result.success) {
        setOrganizations(result.data.organizations);
        setPagination({ total: result.data.organizations.length, pages: 1 });
      }
    } catch (err) {
      setError("Error al cargar las organizaciones");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadOrganizations();
      return;
    }

    try {
      setLoading(true);
      setError(""); // Limpiar errores
      setSuccess(""); // Limpiar mensajes de éxito
      const result = await searchOrganizations(searchTerm);
      
      if (result.success) {
        setOrganizations(result.data.organizations);
        setPagination({ total: result.data.total });
      }
    } catch (err) {
      setError("Error al buscar organizaciones");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Verificar si el usuario es organizador (estudiante o docente) - solo ellos pueden crear/editar organizaciones
  const isOrganizer = () => {
    return user && (user.rol_id === 1 || user.rol_id === 2 || user.rol === 'estudiante' || user.rol === 'docente');
  };

  // Verificar si el usuario puede gestionar organizaciones (secretario o administrador) - solo para ver
  const canManageOrganizations = () => {
    return user && (user.rol_id === 3 || user.rol_id === 4 || user.rol === 'secretario' || user.rol === 'administrador');
  };

  // Verificar si el usuario es el creador de una organización específica
  const isOrganizationCreator = (organization) => {
    return organization && user && organization.creador_id === user.id;
  };

  // Funciones para manejar la eliminación
  const handleDeleteClick = (organization) => {
    setDeleteModal({ isOpen: true, organization });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.organization) return;
    
    try {
      setDeleting(true);
      setError(""); // Limpiar errores anteriores
      setSuccess(""); // Limpiar mensajes de éxito anteriores
      
      const result = await deleteOrganization(deleteModal.organization.id);
      
      if (result.success) {
        // Recargar la lista de organizaciones
        await loadOrganizations();
        setDeleteModal({ isOpen: false, organization: null });
        // Mostrar mensaje de éxito
        setSuccess(`✅ Organización "${deleteModal.organization.nombre}" eliminada exitosamente`);
        
        // Limpiar el mensaje de éxito después de 5 segundos
        setTimeout(() => {
          setSuccess("");
        }, 5000);
      }
    } catch (error) {
      console.error('Error al eliminar organización:', error);
      setError(error.message || 'Error al eliminar la organización');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, organization: null });
  };

  return (
    <div className="organizations-container">
      <MainNavbar />
      
      <div className="organizations-content content-with-navbar">
        <div className="organizations-header">
        <h1>Organizaciones Externas</h1>
        {isOrganizer() && (
          <Link to="/organizations/create" className="btn-primary">
            Crear Organización
          </Link>
        )}
      </div>

      <div className="search-section">
        <div className="search-input-group">
          <input
            type="text"
            placeholder="Buscar por nombre o NIT..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn-search">
            Buscar
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {loading ? (
        <div className="loading">Cargando organizaciones...</div>
      ) : (
        <>
          <div className="organizations-grid">
            {organizations.length === 0 ? (
              <div className="no-data">
                No se encontraron organizaciones
              </div>
            ) : (
              organizations.map((org) => (
                <div key={org.id} className="organization-card">
                  <h3>{org.nombre}</h3>
                  {org.nit && <p><strong>NIT:</strong> {org.nit}</p>}
                  <p><strong>Representante:</strong> {org.representante_legal}</p>
                  {org.telefono && <p><strong>Teléfono:</strong> {org.telefono}</p>}
                  {org.ubicacion && <p><strong>Ubicación:</strong> {org.ubicacion}</p>}
                  {org.sector_economico && (
                    <p><strong>Sector:</strong> {org.sector_economico}</p>
                  )}
                  <div className="card-actions">
                    <Link to={`/organizations/${org.id}`} className="btn-secondary">
                      Ver Detalles
                    </Link>
                    {isOrganizer() && isOrganizationCreator(org) && (
                      <Link to={`/organizations/${org.id}/edit`} className="btn-outline">
                        Editar
                      </Link>
                    )}
                    {isOrganizer() && isOrganizationCreator(org) && (
                      <button 
                        onClick={() => handleDeleteClick(org)}
                        className="btn-delete"
                      >
                        🗑️ Eliminar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn-pagination"
              >
                Anterior
              </button>
              <span className="pagination-info">
                Página {currentPage} de {pagination.pages}
              </span>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === pagination.pages}
                className="btn-pagination"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
      </div>
      
      {/* Modal de confirmación de eliminación */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title={deleteModal.organization?.nombre}
        message="¿Estás seguro de que deseas eliminar esta organización?"
        isLoading={deleting}
      />
    </div>
  );
};

export default Organizations;
