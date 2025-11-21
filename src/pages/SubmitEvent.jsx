// src/pages/SubmitEvent.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById, submitEventForValidation } from "../services/eventService";
import { getStoredUser } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import "./SubmitEvent.css";

const SubmitEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getStoredUser();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const result = await getEventById(id);
      
      if (result.success) {
        setEvent(result.data.event);
        
        // Si el evento no está en estado borrador o rechazado, mostrar error
        if (!['borrador', 'rechazado'].includes(result.data.event.estado)) {
          setError('Solo se pueden enviar a validación eventos en estado "borrador" o "rechazado"');
        }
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

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);

    try {
      const result = await submitEventForValidation(id);

      if (result.success) {
        setSuccess(true);
        // Refrescar notificaciones en el navbar si existe la función
        if (window.refreshNotifications) {
          window.refreshNotifications();
        }
        // Redirigir después de 2 segundos
        setTimeout(() => {
          navigate(`/events/${id}`);
        }, 2000);
      } else {
        setError(result.message || "Error al enviar el evento");
      }
    } catch (err) {
      console.error("Error al enviar evento:", err);
      setError(err.message || "Error en el servidor");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="submit-event-container">
        <MainNavbar />
        <div className="submit-event-content content-with-navbar">
          <div className="loading">Cargando datos del evento...</div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="submit-event-container">
        <MainNavbar />
        <div className="submit-event-content content-with-navbar">
          <div className="error-message">{error}</div>
          <button onClick={() => navigate("/events")} className="btn-back">
            Volver a Eventos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="submit-event-container">
      <MainNavbar />
      
      <div className="submit-event-content content-with-navbar">
        {success ? (
          // Vista de éxito
          <div className="success-card">
            <div className="success-icon">✅</div>
            <h1>¡Evento {event.estado === 'rechazado' ? 'Reenviado' : 'Enviado'} Exitosamente!</h1>
            <p className="success-message-text">
              Tu evento "<strong>{event.titulo}</strong>" ha sido {event.estado === 'rechazado' ? 'reenviado' : 'enviado'} a la Secretaría Académica para su revisión y aprobación.
            </p>
            <div className="success-details">
              <p><strong>Estado actual:</strong> Enviado</p>
              <p><strong>Próximo paso:</strong> La Secretaría Académica revisará tu evento y te notificará el resultado.</p>
            </div>
            <button 
              onClick={() => navigate(`/events/${id}`)}
              className="btn-primary"
            >
              Ver Detalles del Evento
            </button>
          </div>
        ) : (
          // Vista de confirmación
          <div className="confirmation-card">
            <div className="card-header">
              <h1>{event.estado === 'rechazado' ? 'Reenviar Evento a Validación' : 'Enviar Evento a Validación'}</h1>
              <div className="warning-icon">⚠️</div>
            </div>

            <div className="event-summary">
              <h3>Resumen del Evento</h3>
              <div className="summary-item">
                <label>Título:</label>
                <span>{event.titulo}</span>
              </div>
              <div className="summary-item">
                <label>Tipo:</label>
                <span>{event.tipo === 'academico' ? 'Académico' : 'Lúdico'}</span>
              </div>
              <div className="summary-item">
                <label>Fechas:</label>
                <span>{formatDate(event.fecha_inicio)} - {formatDate(event.fecha_fin)}</span>
              </div>
              <div className="summary-item">
                <label>Lugar:</label>
                <span>{event.lugar}</span>
              </div>
              {event.organizaciones && event.organizaciones.length > 0 && (
                <div className="summary-item">
                  <label>Organizaciones:</label>
                  <span>{event.organizaciones.map(org => org.nombre).join(', ')}</span>
                </div>
              )}
            </div>

            {event.estado === 'rechazado' && event.justificacion_rechazo && (
              <div className="rejection-info">
                <h3>Justificación de Rechazo Anterior</h3>
                <div className="rejection-text">
                  {event.justificacion_rechazo}
                </div>
                <p className="rejection-note">
                  <strong>Nota:</strong> Por favor, revisa los comentarios anteriores y realiza las correcciones necesarias antes de reenviar el evento.
                </p>
              </div>
            )}

            <div className="confirmation-info">
              <h3>Información Importante</h3>
              <ul>
                <li>El evento será {event.estado === 'rechazado' ? 'reenviado' : 'enviado'} a la Secretaría Académica para su revisión</li>
                <li>Una vez enviado, no podrás modificarlo hasta que sea evaluado</li>
                <li>Recibirás una notificación cuando el evento sea aprobado o rechazado</li>
                <li>Si es rechazado, podrás modificarlo y volver a enviarlo</li>
              </ul>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="card-actions">
              <button 
                type="button"
                onClick={() => navigate(`/events/${id}`)}
                className="btn-cancel"
                disabled={submitting}
              >
                Cancelar
              </button>
              <button 
                onClick={handleSubmit}
                className="btn-submit"
                disabled={submitting || !['borrador', 'rechazado'].includes(event.estado)}
              >
                {submitting ? "Enviando..." : (event.estado === 'rechazado' ? "Reenviar a Validación" : "Enviar a Validación")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubmitEvent;

