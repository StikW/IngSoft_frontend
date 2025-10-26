import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyEvents } from "../services/eventService";
import { getStoredUser } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import "./MyEvents.css";

const MyEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(""); // borrador, enviado, aprobado, rechazado
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const user = getStoredUser();

  // Verificar si el usuario es organizador (estudiante o docente)
  const isOrganizer = () => {
    return user && (user.rol_id === 1 || user.rol_id === 2 || user.rol === 'estudiante' || user.rol === 'docente');
  };

  // Verificar si el usuario es el organizador de un evento específico
  const isEventOrganizer = (event) => {
    return event && user && event.organizador_id === user.id;
  };

  useEffect(() => {
    loadMyEvents();
  }, [currentPage, filter, searchTerm]);

  const loadMyEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const filters = {};
      if (filter) filters.estado = filter;
      if (searchTerm) filters.titulo = searchTerm;
      
      console.log('🔍 Cargando mis eventos con filtros:', filters);
      const result = await getMyEvents(filters, currentPage, 10);
      
      console.log('📦 Resultado recibido:', result);
      
      if (result.success) {
        setEvents(result.data.events || []);
        setPagination(result.data.pagination || {});
        console.log('✅ Eventos cargados:', result.data.events?.length || 0);
      } else {
        setError(result.message || "Error al cargar tus eventos");
      }
    } catch (err) {
      setError("Error al cargar tus eventos");
      console.error('❌ Error en loadMyEvents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadMyEvents();
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const getStatusColor = (estado) => {
    switch (estado) {
      case 'borrador': return 'status-draft';
      case 'enviado': return 'status-sent';
      case 'aprobado': return 'status-approved';
      case 'rechazado': return 'status-rejected';
      default: return 'status-draft';
    }
  };

  const getStatusText = (estado) => {
    switch (estado) {
      case 'borrador': return 'Borrador';
      case 'enviado': return 'Enviado';
      case 'aprobado': return 'Aprobado';
      case 'rechazado': return 'Rechazado';
      default: return estado;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="my-events-container">
      <MainNavbar />
      
      <div className="my-events-content content-with-navbar">
        <div className="my-events-header">
          <h1>Mis Eventos</h1>
          <Link to="/events/create" className="btn-primary">
            Crear Evento
          </Link>
        </div>

        {/* Barra de búsqueda */}
        <div className="search-section">
          <div className="search-input-group">
            <input
              type="text"
              placeholder="Buscar por nombre del evento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} className="btn-search">
              Buscar
            </button>
            {searchTerm && (
              <button onClick={handleClearSearch} className="btn-clear">
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Filtros por estado */}
        <div className="filter-section">
          <div className="filter-buttons">
            <button
              className={filter === "" ? "btn-filter active" : "btn-filter"}
              onClick={() => setFilter("")}
            >
              Todos
            </button>
            <button
              className={filter === "borrador" ? "btn-filter active" : "btn-filter"}
              onClick={() => setFilter("borrador")}
            >
              Borradores
            </button>
            <button
              className={filter === "enviado" ? "btn-filter active" : "btn-filter"}
              onClick={() => setFilter("enviado")}
            >
              Enviados
            </button>
            <button
              className={filter === "aprobado" ? "btn-filter active" : "btn-filter"}
              onClick={() => setFilter("aprobado")}
            >
              Aprobados
            </button>
            <button
              className={filter === "rechazado" ? "btn-filter active" : "btn-filter"}
              onClick={() => setFilter("rechazado")}
            >
              Rechazados
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Cargando tus eventos...</div>
        ) : (
          <>
            {events.length === 0 ? (
              <div className="no-events">
                <div className="no-events-icon">📅</div>
                <h2>No has creado eventos aún</h2>
                <p>Crea tu primer evento para comenzar a gestionar tus actividades universitarias.</p>
                <Link to="/events/create" className="btn-primary">
                  Crear Mi Primer Evento
                </Link>
              </div>
            ) : (
              <>
                <div className="events-stats">
                  <p>Mostrando {events.length} de {pagination.total} eventos</p>
                </div>

                <div className="events-grid">
                  {events.map((event) => (
                    <div key={event.id} className="event-card">
                      <div className="event-header">
                        <h3>{event.titulo}</h3>
                        <span className={`status-badge ${getStatusColor(event.estado)}`}>
                          {getStatusText(event.estado)}
                        </span>
                      </div>
                      
                      <p className="event-description">{event.descripcion}</p>
                      
                      <div className="event-details">
                        <div className="detail-item">
                          <strong>Tipo:</strong> {event.tipo === 'academico' ? 'Académico' : 'Lúdico'}
                        </div>
                        <div className="detail-item">
                          <strong>Fecha:</strong> {formatDate(event.fecha_inicio)} - {formatDate(event.fecha_fin)}
                        </div>
                        <div className="detail-item">
                          <strong>Lugar:</strong> {event.lugar}
                        </div>
                      </div>

                      <div className="card-actions">
                        <Link to={`/events/${event.id}`} className="btn-secondary">
                          Ver Detalles
                        </Link>
                        {(event.estado === 'borrador' || event.estado === 'rechazado') && (
                          <Link to={`/events/${event.id}/edit`} className="btn-outline">
                            Editar
                          </Link>
                        )}
                        {isOrganizer() && isEventOrganizer(event) && event.estado === 'borrador' && (
                          <Link to={`/events/${event.id}/submit`} className="btn-primary">
                            Enviar a Validación
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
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
          </>
        )}
      </div>
    </div>
  );
};

export default MyEvents;

