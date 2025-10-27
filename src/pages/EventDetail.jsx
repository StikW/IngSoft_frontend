import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getEventById, approveEvent, rejectEvent } from "../services/eventService";
import { getStoredUser } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import "./EventDetail.css";

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectJustification, setRejectJustification] = useState("");
  const [processing, setProcessing] = useState(false);
  const user = getStoredUser();

  // Verificar si el usuario puede gestionar eventos (secretario o administrador)
  const canManageEvents = () => {
    return user && (user.rol_id === 3 || user.rol_id === 4 || user.rol === 'secretario' || user.rol === 'administrador');
  };

  // Verificar si el usuario es organizador (estudiante o docente)
  const isOrganizer = () => {
    return user && (user.rol_id === 1 || user.rol_id === 2 || user.rol === 'estudiante' || user.rol === 'docente');
  };

  // Verificar si el usuario es el organizador del evento
  const isEventOrganizer = () => {
    return event && user && event.organizador_id === user.id;
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const result = await getEventById(id);
      
      if (result.success) {
        setEvent(result.data.event);
      } else {
        setError(result.message || "Error al cargar el evento");
      }
    } catch (err) {
      setError("Error al cargar los datos del evento");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleApprove = async () => {
    if (!window.confirm('¿Estás seguro de que deseas aprobar este evento?')) {
      return;
    }

    try {
      setProcessing(true);
      const result = await approveEvent(id);
      
      if (result.success) {
        alert('✅ Evento aprobado exitosamente');
        loadEvent(); // Recargar el evento para mostrar el nuevo estado
        
        // Refrescar notificaciones si la función está disponible
        if (window.refreshNotifications) {
          await window.refreshNotifications();
        }
      } else {
        setError(result.message || "Error al aprobar el evento");
      }
    } catch (err) {
      console.error("Error al aprobar evento:", err);
      setError(err.message || "Error al aprobar el evento");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectJustification.trim()) {
      setError("Debes proporcionar una justificación para rechazar el evento");
      return;
    }

    try {
      setProcessing(true);
      const result = await rejectEvent(id, rejectJustification);
      
      if (result.success) {
        alert('⚠️ Evento rechazado exitosamente');
        setShowRejectModal(false);
        setRejectJustification("");
        loadEvent(); // Recargar el evento para mostrar el nuevo estado
        
        // Refrescar notificaciones si la función está disponible
        if (window.refreshNotifications) {
          await window.refreshNotifications();
        }
      } else {
        setError(result.message || "Error al rechazar el evento");
      }
    } catch (err) {
      console.error("Error al rechazar evento:", err);
      setError(err.message || "Error al rechazar el evento");
    } finally {
      setProcessing(false);
    }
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

  if (loading) {
    return (
      <div className="event-detail-container">
        <MainNavbar />
        <div className="event-detail-content content-with-navbar">
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Cargando información del evento...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="event-detail-container">
        <MainNavbar />
        <div className="event-detail-content content-with-navbar">
          <div className="error-message">
            <h2>Error</h2>
            <p>{error}</p>
            <button onClick={() => navigate("/events")} className="btn-primary">
              Volver a Eventos
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-detail-container">
        <MainNavbar />
        <div className="event-detail-content content-with-navbar">
          <div className="no-data">
            <h2>Evento no encontrado</h2>
            <p>El evento que buscas no existe o ha sido eliminado.</p>
            <button onClick={() => navigate("/events")} className="btn-primary">
              Volver a Eventos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="event-detail-container">
      <MainNavbar />
      
      <div className="event-detail-content content-with-navbar">
        {/* Header con navegación */}
        <div className="detail-header">
          <div className="header-left">
            <div className="breadcrumb">
              <Link to="/events" className="breadcrumb-link">
                Eventos
              </Link>
              <span className="breadcrumb-separator">›</span>
              <span className="breadcrumb-current">{event.titulo}</span>
            </div>
            <Link to="/events" className="btn-back">
              ← Volver a Eventos
            </Link>
          </div>
        </div>

        {/* Información principal */}
        <div className="event-detail-card">
          <div className="card-header">
            <h1>{event.titulo}</h1>
            <div className="event-badges">
              <span className={`status-badge ${getStatusColor(event.estado)}`}>
                {getStatusText(event.estado)}
              </span>
              <span className="badge-type">
                {event.tipo === 'academico' ? 'Académico' : 'Lúdico'}
              </span>
            </div>
          </div>

          <div className="card-content">
            <div className="info-grid">
              {/* Información básica */}
              <div className="info-section">
                <h3>Información General</h3>
                <div className="info-items">
                  <div className="info-item">
                    <label>Descripción:</label>
                    <span>{event.descripcion || 'No especificada'}</span>
                  </div>
                  
                  <div className="info-item">
                    <label>Tipo:</label>
                    <span>{event.tipo === 'academico' ? 'Académico' : 'Lúdico'}</span>
                  </div>
                  
                  <div className="info-item">
                    <label>Estado:</label>
                    <span className={`status-text ${getStatusColor(event.estado)}`}>
                      {getStatusText(event.estado)}
                    </span>
                  </div>

                  {event.unidad_academica_nombre && (
                    <div className="info-item">
                      <label>Unidad Académica:</label>
                      <span>{event.unidad_academica_nombre}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Fechas y lugar */}
              <div className="info-section">
                <h3>Ubicación y Fechas</h3>
                <div className="info-items">
                  <div className="info-item">
                    <label>Lugar:</label>
                    <span>{event.lugar}</span>
                  </div>
                  
                  <div className="info-item">
                    <label>Fecha de Inicio:</label>
                    <span>{formatDate(event.fecha_inicio)}</span>
                  </div>
                  
                  <div className="info-item">
                    <label>Fecha de Fin:</label>
                    <span>{formatDate(event.fecha_fin)}</span>
                  </div>

                  {event.fecha_registro && (
                    <div className="info-item">
                      <label>Fecha de Registro:</label>
                      <span>{formatDate(event.fecha_registro)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Organizador */}
              <div className="info-section">
                <h3>Organizador</h3>
                <div className="info-items">
                  {event.organizador_nombre && (
                    <div className="info-item">
                      <label>Nombre:</label>
                      <span>{event.organizador_nombre}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Organizaciones asociadas */}
              {event.organizaciones && event.organizaciones.length > 0 && (
                <div className="info-section">
                  <h3>Organizaciones Asociadas</h3>
                  <div className="info-items">
                    {event.organizaciones.map((org, index) => (
                      <div key={index} className="info-item">
                        <label>{index === 0 ? 'Organizaciones:' : ''}</label>
                        <span>
                          <Link to={`/organizations/${org.organizacion_externa_id}`} className="org-link">
                            {org.nombre}
                          </Link>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Responsables */}
              {event.responsables && event.responsables.length > 0 && (
                <div className="info-section">
                  <h3>Responsables</h3>
                  <div className="info-items">
                    {event.responsables.map((resp, index) => (
                      <div key={index} className="info-item">
                        <label>{resp.nombre}:</label>
                        <span className="badge-role">{resp.rol_responsable}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documentos */}
              {(event.aval_pdf || event.acta_comite_pdf) && (
                <div className="info-section">
                  <h3>Documentos</h3>
                  <div className="info-items">
                    {event.aval_pdf && (
                      <div className="info-item">
                        <label>Aval PDF:</label>
                        <span>
                          <a 
                            href={`http://localhost:3000${event.aval_pdf}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="document-link"
                          >
                            📄 Ver aval
                          </a>
                        </span>
                      </div>
                    )}
                    
                    {event.acta_comite_pdf && (
                      <div className="info-item">
                        <label>Acta del Comité:</label>
                        <span>
                          <a 
                            href={`http://localhost:3000${event.acta_comite_pdf}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="document-link"
                          >
                            📄 Ver acta
                          </a>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Justificación de rechazo */}
              {event.estado === 'rechazado' && event.justificacion_rechazo && (
                <div className="info-section">
                  <h3>Justificación de Rechazo</h3>
                  <div className="info-items">
                    <div className="info-item">
                      <span className="rejection-text">{event.justificacion_rechazo}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Botones de acción */}
            <div className="card-actions">
              {canManageEvents() && (event.estado === 'borrador' || event.estado === 'rechazado') && (
                <Link to={`/events/${id}/edit`} className="btn-edit">
                  ✏️ Editar Evento
                </Link>
              )}
              {isOrganizer() && isEventOrganizer() && (event.estado === 'borrador' || event.estado === 'rechazado') && (
                <Link to={`/events/${id}/submit`} className="btn-submit">
                  📤 Enviar a Validación
                </Link>
              )}
              {/* Botones de evaluación para secretarios/administradores */}
              {canManageEvents() && event.estado === 'enviado' && (
                <>
                  <button 
                    onClick={handleApprove}
                    className="btn-approve"
                    disabled={processing}
                  >
                    ✅ Aprobar Evento
                  </button>
                  <button 
                    onClick={() => setShowRejectModal(true)}
                    className="btn-reject"
                    disabled={processing}
                  >
                    ❌ Rechazar Evento
                  </button>
                </>
              )}
            </div>

            {/* Modal de rechazo */}
            {showRejectModal && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>Rechazar Evento</h3>
                  <p>¿Estás seguro de que deseas rechazar este evento?</p>
                  <div className="form-group">
                    <label>Justificación del rechazo *</label>
                    <textarea
                      value={rejectJustification}
                      onChange={(e) => setRejectJustification(e.target.value)}
                      placeholder="Ingresa la razón por la cual se rechaza este evento..."
                      rows={4}
                      required
                    />
                  </div>
                  <div className="modal-actions">
                    <button 
                      onClick={() => {
                        setShowRejectModal(false);
                        setRejectJustification("");
                      }}
                      className="btn-cancel"
                      disabled={processing}
                    >
                      Cancelar
                    </button>
                    <button 
                      onClick={handleReject}
                      className="btn-confirm-reject"
                      disabled={processing}
                    >
                      {processing ? "Rechazando..." : "Confirmar Rechazo"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;

