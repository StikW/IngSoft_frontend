// src/pages/EditEvent.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById, updateEvent } from "../services/eventService";
import { getAllOrganizations } from "../services/organizationService";
import { getStoredUser } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import "./CreateEvent.css";

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getStoredUser();
  
  console.log('🚀 EditEvent: Componente iniciado con ID:', id);
  console.log('👤 EditEvent: Usuario actual:', user);
  
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    tipo: "academico",
    fecha_inicio: "",
    fecha_fin: "",
    lugar: "",
    unidad_academica_id: "",
    organizaciones_externas_ids: [],
    aval_pdf: null,
    acta_comite_pdf: null,
    organizador_id: null
  });

  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadEvent();
    loadOrganizations();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      console.log('🔍 EditEvent: Cargando evento con ID:', id);
      const result = await getEventById(id);
      
      if (result.success) {
        const event = result.data.event;
        console.log('✅ EditEvent: Evento cargado:', event);
        console.log('📊 EditEvent: Estado del evento:', event.estado);
        
        // Formatear fechas para inputs de tipo date (YYYY-MM-DD)
        const formatDateForInput = (dateString) => {
          if (!dateString) return "";
          const date = new Date(dateString);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };
        
        setForm({
          titulo: event.titulo || "",
          descripcion: event.descripcion || "",
          tipo: event.tipo || "academico",
          fecha_inicio: formatDateForInput(event.fecha_inicio),
          fecha_fin: formatDateForInput(event.fecha_fin),
          lugar: event.lugar || "",
          unidad_academica_id: event.unidad_academica_id || "",
          organizaciones_externas_ids: event.organizaciones?.map(org => org.id) || [],
          aval_pdf: null,
          acta_comite_pdf: null,
          organizador_id: event.organizador_id || null
        });
      } else {
        console.error('❌ EditEvent: Error al cargar evento:', result.message);
        setError(result.message || "Error al cargar el evento");
      }
    } catch (err) {
      console.error('❌ EditEvent: Error en loadEvent:', err);
      setError("Error al cargar los datos del evento");
    } finally {
      setLoading(false);
    }
  };

  const loadOrganizations = async () => {
    try {
      setLoadingOrgs(true);
      const result = await getAllOrganizations();
      if (result.success) {
        setOrganizations(result.data.organizations);
      }
    } catch (err) {
      console.error("Error al cargar organizaciones:", err);
    } finally {
      setLoadingOrgs(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleOrganizationChange = (e) => {
    const selectedId = parseInt(e.target.value);
    if (selectedId === 0) return;
    
    const currentIds = form.organizaciones_externas_ids;
    if (!currentIds.includes(selectedId)) {
      setForm({ ...form, organizaciones_externas_ids: [...currentIds, selectedId] });
    }
  };

  const removeOrganization = (idToRemove) => {
    setForm({ 
      ...form, 
      organizaciones_externas_ids: form.organizaciones_externas_ids.filter(id => id !== idToRemove) 
    });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setForm({ ...form, [name]: files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    console.log('💾 EditEvent: Iniciando actualización del evento:', id);
    console.log('📝 EditEvent: Datos del formulario:', form);

    // Validación
    if (!form.titulo || !form.descripcion || !form.fecha_inicio || !form.fecha_fin || !form.lugar) {
      setError("Los campos título, descripción, fechas y lugar son obligatorios");
      setSaving(false);
      return;
    }

    // Validar fechas
    if (new Date(form.fecha_inicio) >= new Date(form.fecha_fin)) {
      setError("La fecha de inicio debe ser anterior a la fecha de fin");
      setSaving(false);
      return;
    }

    // Validar que se seleccione al menos una organización externa
    if (!form.organizaciones_externas_ids || form.organizaciones_externas_ids.length === 0) {
      setError("Debe seleccionar al menos una organización externa");
      setSaving(false);
      return;
    }

    // PDFs no son obligatorios durante la edición; solo si el usuario adjunta nuevos

    try {
      // Si el usuario adjuntó archivos, usar FormData; si no, enviar JSON
      let result;
      if (form.aval_pdf || form.acta_comite_pdf) {
        const formData = new FormData();
        formData.append("titulo", form.titulo);
        formData.append("descripcion", form.descripcion);
        formData.append("tipo", form.tipo);
        formData.append("fecha_inicio", form.fecha_inicio);
        formData.append("fecha_fin", form.fecha_fin);
        formData.append("lugar", form.lugar);
        if (form.unidad_academica_id) formData.append("unidad_academica_id", form.unidad_academica_id);
        if (form.organizaciones_externas_ids && form.organizaciones_externas_ids.length > 0) {
          formData.append("organizaciones_externas_ids", form.organizaciones_externas_ids.join(','));
        }
        if (form.aval_pdf) formData.append("aval_pdf", form.aval_pdf);
        if (form.acta_comite_pdf) formData.append("acta_comite_pdf", form.acta_comite_pdf);
        console.log('📤 EditEvent: Enviando FormData al backend');
        result = await updateEvent(id, formData);
      } else {
        const eventData = {
          titulo: form.titulo,
          descripcion: form.descripcion,
          tipo: form.tipo,
          fecha_inicio: form.fecha_inicio,
          fecha_fin: form.fecha_fin,
          lugar: form.lugar,
          unidad_academica_id: form.unidad_academica_id || null,
          organizaciones_externas_ids: form.organizaciones_externas_ids
        };
        console.log('📤 EditEvent: Enviando JSON al backend:', eventData);
        result = await updateEvent(id, eventData);
      }
      console.log('📥 EditEvent: Respuesta del backend:', result);

      if (result.success) {
        setSuccess("Evento actualizado exitosamente 🎉");
        setTimeout(() => {
          console.log('🔄 EditEvent: Redirigiendo a detalles del evento');
          navigate(`/events/${id}`);
        }, 1500);
      } else {
        console.error('❌ EditEvent: Error en la respuesta:', result.message);
        setError(result.message || "Error al actualizar el evento");
      }
    } catch (err) {
      console.error("❌ EditEvent: Error al actualizar evento:", err);
      setError(err.message || "Error en el servidor");
    } finally {
      setSaving(false);
    }
  };

  // Verificar permisos
  const canManageEvents = () => {
    return user && (user.rol_id === 3 || user.rol_id === 4 || user.rol === 'secretario' || user.rol === 'administrador');
  };

  const isOrganizer = () => {
    return user && (user.rol_id === 1 || user.rol_id === 2 || user.rol === 'estudiante' || user.rol === 'docente');
  };

  // Verificar si el usuario puede editar este evento específico
  const canEditThisEvent = () => {
    if (canManageEvents()) return true; // Secretarios y administradores pueden editar cualquier evento
    if (isOrganizer() && form.organizador_id && user.id === form.organizador_id) return true; // Organizadores pueden editar sus propios eventos
    return false;
  };

  // Evitar navegar durante render; hacer la comprobación después de cargar
  useEffect(() => {
    if (!loading && !canEditThisEvent()) {
      console.log('❌ EditEvent: Usuario no tiene permisos para editar este evento');
      console.log('👤 Usuario:', user);
      console.log('📝 Form organizador_id:', form.organizador_id);
      navigate("/events");
    }
  }, [loading, form.organizador_id, user, navigate]);

  if (loading) {
    return (
      <div className="create-event-container">
        <MainNavbar />
        <div className="create-event-content content-with-navbar">
          <div className="loading">Cargando datos del evento...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-event-container">
      <MainNavbar />
      
      <div className="create-event-content content-with-navbar">
        <div className="form-header">
          <h1>Editar Evento</h1>
          <button 
            className="btn-back" 
            onClick={() => navigate(`/events/${id}`)}
          >
            ← Volver
          </button>
        </div>

        <form onSubmit={handleSubmit} className="event-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="titulo">Título del Evento *</label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={form.titulo}
              onChange={handleChange}
              required
              placeholder="Ej: Conferencia de Inteligencia Artificial"
            />
          </div>
          <div className="form-group">
            <label htmlFor="tipo">Tipo de Evento *</label>
            <select
              id="tipo"
              name="tipo"
              value={form.tipo}
              onChange={handleChange}
              required
            >
              <option value="academico">Académico</option>
              <option value="ludico">Lúdico</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="descripcion">Descripción *</label>
          <textarea
            id="descripcion"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            required
            rows={4}
            placeholder="Describe el evento, objetivos, agenda, etc."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="fecha_inicio">Fecha de Inicio *</label>
            <input
              type="date"
              id="fecha_inicio"
              name="fecha_inicio"
              value={form.fecha_inicio}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="fecha_fin">Fecha de Fin *</label>
            <input
              type="date"
              id="fecha_fin"
              name="fecha_fin"
              value={form.fecha_fin}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="lugar">Lugar *</label>
            <input
              type="text"
              id="lugar"
              name="lugar"
              value={form.lugar}
              onChange={handleChange}
              required
              placeholder="Ej: Auditorio Principal, Universidad"
            />
          </div>
          <div className="form-group">
            <label htmlFor="organizaciones_externas_ids">Organizaciones Externas *</label>
            <select
              id="organizaciones_externas_ids"
              name="organizaciones_externas_ids"
              onChange={handleOrganizationChange}
              disabled={loadingOrgs}
              defaultValue=""
            >
              <option value="">Seleccionar organización (obligatorio)</option>
              {organizations
                .filter(org => !form.organizaciones_externas_ids.includes(org.id))
                .map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.nombre}
                  </option>
                ))}
            </select>
            {form.organizaciones_externas_ids.length > 0 && (
              <div className="selected-organizations">
                <p>Organizaciones seleccionadas:</p>
                <ul>
                  {form.organizaciones_externas_ids.map(orgId => {
                    const org = organizations.find(o => o.id === orgId);
                    return org ? (
                      <li key={orgId}>
                        {org.nombre}
                        <button 
                          type="button" 
                          onClick={() => removeOrganization(orgId)}
                          className="remove-org-btn"
                        >
                          ✕
                        </button>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="aval_pdf">Aval PDF *</label>
            <input
              type="file"
              id="aval_pdf"
              name="aval_pdf"
              accept=".pdf"
              onChange={handleFileChange}
            />
            <small>Documento de aval del evento</small>
          </div>
          <div className="form-group">
            <label htmlFor="acta_comite_pdf">Acta de Comité PDF *</label>
            <input
              type="file"
              id="acta_comite_pdf"
              name="acta_comite_pdf"
              accept=".pdf"
              onChange={handleFileChange}
            />
            <small>Acta de aprobación del comité</small>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-cancel"
            onClick={() => navigate(`/events/${id}`)}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn-submit"
            disabled={saving}
          >
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default EditEvent;

