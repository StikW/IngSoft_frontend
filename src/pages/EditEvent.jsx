// src/pages/EditEvent.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById, updateEvent, getAllAcademicUnits, getUsersByRole } from "../services/eventService";
import { getAllOrganizations } from "../services/organizationService";
import { getAllLugares } from "../services/lugarService";
import { getAllPrograms } from "../services/academicService";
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
    fecha: "",
    hora_inicio: "",
    hora_fin: "",
    lugar_id: "",
    capacidad_esperada: "",
    unidades_academicas_ids: [],
    organizadores_ids: [],
    organizaciones_externas_ids: [],
    responsables: [],
    avales: [],
    acta_comite_pdf: null
  });

  const [event, setEvent] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [academicUnits, setAcademicUnits] = useState([]);
  const [lugares, setLugares] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [docentes, setDocentes] = useState([]);
  const [programas, setProgramas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [loadingLugares, setLoadingLugares] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadEvent();
    loadOrganizations();
    loadAcademicUnits();
    loadLugares();
    loadUsers();
    loadPrograms();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      console.log('🔍 EditEvent: Cargando evento con ID:', id);
      const result = await getEventById(id);
      
      if (result.success) {
        const eventData = result.data.event;
        console.log('✅ EditEvent: Evento cargado:', eventData);
        console.log('📊 EditEvent: Estado del evento:', eventData.estado);
        console.log('👤 EditEvent: Creador ID:', eventData.creador_id);
        console.log('👤 EditEvent: Usuario actual ID:', user?.id);
        
        // Guardar el evento completo para verificar permisos
        setEvent(eventData);
        
        // Formatear fecha para input de tipo date (YYYY-MM-DD)
        const formatDateForInput = (dateString) => {
          if (!dateString) return "";
          const date = new Date(dateString);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };

        // Formatear hora para input de tipo time (HH:MM)
        const formatTimeForInput = (timeString) => {
          if (!timeString) return "";
          // Si viene como "HH:MM:SS", tomar solo "HH:MM"
          return timeString.substring(0, 5);
        };
        
        setForm({
          titulo: eventData.titulo || "",
          descripcion: eventData.descripcion || "",
          tipo: eventData.tipo || "academico",
          fecha: formatDateForInput(eventData.fecha),
          hora_inicio: formatTimeForInput(eventData.hora_inicio),
          hora_fin: formatTimeForInput(eventData.hora_fin),
          lugar_id: eventData.lugar_id?.toString() || "",
          capacidad_esperada: eventData.capacidad_esperada?.toString() || "",
          unidades_academicas_ids: eventData.unidades_academicas?.map(u => u.id) || [],
          organizadores_ids: eventData.organizadores?.map(o => o.usuario_id) || [],
          organizaciones_externas_ids: eventData.organizaciones?.map(org => org.id) || [],
          responsables: eventData.responsables || [],
          avales: eventData.avales || [],
          acta_comite_pdf: null // No pre-cargar archivos, solo permitir reemplazo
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
        setOrganizations(result.data.organizations || []);
      }
    } catch (err) {
      console.error("Error al cargar organizaciones:", err);
    } finally {
      setLoadingOrgs(false);
    }
  };

  const loadAcademicUnits = async () => {
    try {
      setLoadingUnits(true);
      const result = await getAllAcademicUnits();
      if (result.success) {
        setAcademicUnits(result.data.units || []);
      }
    } catch (err) {
      console.error("Error al cargar unidades académicas:", err);
    } finally {
      setLoadingUnits(false);
    }
  };

  const loadLugares = async () => {
    try {
      setLoadingLugares(true);
      const result = await getAllLugares();
      if (result.success) {
        setLugares(result.data.lugares || []);
      }
    } catch (err) {
      console.error("Error al cargar lugares:", err);
    } finally {
      setLoadingLugares(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const [estudiantesResult, docentesResult] = await Promise.all([
        getUsersByRole(1),
        getUsersByRole(2)
      ]);
      if (estudiantesResult.success) {
        setEstudiantes(estudiantesResult.data.users || []);
      }
      if (docentesResult.success) {
        setDocentes(docentesResult.data.users || []);
      }
    } catch (err) {
      console.error("Error al cargar usuarios:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadPrograms = async () => {
    try {
      setLoadingPrograms(true);
      const result = await getAllPrograms();
      if (result.success) {
        setProgramas(result.data.programs || []);
      }
    } catch (err) {
      console.error("Error al cargar programas:", err);
    } finally {
      setLoadingPrograms(false);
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
    setForm({ ...form, [name]: files[0] || null });
  };

  // Calcular programas únicos necesarios para avales
  const calculateRequiredAvales = () => {
    const programasUnicos = new Set();
    
    // Agregar programa del creador (si es estudiante)
    if (user && user.rol_id === 1 && user.programa_id) {
      programasUnicos.add(user.programa_id);
    }
    
    // Agregar programas de organizadores seleccionados (si son estudiantes)
    if (form.organizadores_ids.length > 0) {
      form.organizadores_ids.forEach(orgId => {
        const estudiante = estudiantes.find(e => e.id === orgId);
        if (estudiante && estudiante.programa_id) {
          programasUnicos.add(estudiante.programa_id);
        }
      });
    }
    
    return Array.from(programasUnicos);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    console.log('💾 EditEvent: Iniciando actualización del evento:', id);
    console.log('📝 EditEvent: Datos del formulario:', form);

    // Validación básica
    if (!form.titulo || !form.descripcion || !form.fecha || !form.hora_inicio || !form.hora_fin || !form.lugar_id || !form.capacidad_esperada) {
      setError("Los campos título, descripción, fecha, horas, lugar y capacidad esperada son obligatorios");
      setSaving(false);
      return;
    }

    // Validar horas
    if (form.hora_inicio >= form.hora_fin) {
      setError("La hora de inicio debe ser anterior a la hora de fin");
      setSaving(false);
      return;
    }

    // Validar capacidad esperada
    const capacidad = parseInt(form.capacidad_esperada);
    if (isNaN(capacidad) || capacidad <= 0) {
      setError("La capacidad esperada debe ser un número mayor a 0");
      setSaving(false);
      return;
    }

    // Validar capacidad vs capacidad máxima del lugar
    const lugarSeleccionado = lugares.find(l => l.id === parseInt(form.lugar_id));
    if (lugarSeleccionado && capacidad > lugarSeleccionado.capacidad_max) {
      setError(`La capacidad esperada (${capacidad}) no puede superar la capacidad máxima del lugar (${lugarSeleccionado.capacidad_max})`);
      setSaving(false);
      return;
    }

    // Validar unidades académicas
    if (!form.unidades_academicas_ids || form.unidades_academicas_ids.length === 0) {
      setError("Debe seleccionar al menos una unidad académica");
      setSaving(false);
      return;
    }

    // Validar responsables por unidad
    for (const unidadId of form.unidades_academicas_ids) {
      const responsablesUnidad = form.responsables.filter(r => r.unidad_academica_id === unidadId);
      if (responsablesUnidad.length === 0) {
        const unidad = academicUnits.find(u => u.id === unidadId);
        setError(`Debe seleccionar al menos un responsable para la unidad académica: ${unidad?.nombre || unidadId}`);
        setSaving(false);
        return;
      }
    }

    // Validar organizaciones externas
    if (!form.organizaciones_externas_ids || form.organizaciones_externas_ids.length === 0) {
      setError("Debe seleccionar al menos una organización externa");
      setSaving(false);
      return;
    }

    // Validar avales
    const programasRequeridos = calculateRequiredAvales();
    if (programasRequeridos.length > 0) {
      const programasConAval = new Set(form.avales.map(a => a.programa_id).filter(id => id));
      for (const progId of programasRequeridos) {
        if (!programasConAval.has(progId)) {
          const programa = programas.find(p => p.id === progId);
          setError(`Debe proporcionar un aval para el programa académico: ${programa?.nombre || progId}`);
          setSaving(false);
          return;
        }
      }
    }

    try {
      const formData = new FormData();
      formData.append("titulo", form.titulo);
      formData.append("descripcion", form.descripcion);
      formData.append("tipo", form.tipo);
      formData.append("fecha", form.fecha);
      formData.append("hora_inicio", form.hora_inicio);
      formData.append("hora_fin", form.hora_fin);
      formData.append("lugar_id", form.lugar_id);
      formData.append("capacidad_esperada", form.capacidad_esperada);
      
      if (form.unidades_academicas_ids.length > 0) {
        formData.append("unidades_academicas_ids", form.unidades_academicas_ids.join(','));
      }
      
      if (form.organizadores_ids.length > 0) {
        formData.append("organizadores_ids", form.organizadores_ids.join(','));
      }
      
      if (form.organizaciones_externas_ids.length > 0) {
        formData.append("organizaciones_externas_ids", form.organizaciones_externas_ids.join(','));
      }
      
      if (form.responsables.length > 0) {
        formData.append("responsables", JSON.stringify(form.responsables));
      }
      
      // Enviar avales
      if (form.avales.length > 0) {
        form.avales.forEach((aval, index) => {
          if (aval.archivo_pdf) {
            const idx = aval.programa_id || aval.unidad_academica_id || index;
            formData.append(`aval_${idx}_pdf`, aval.archivo_pdf);
            if (aval.programa_id) formData.append(`aval_${idx}_programa_id`, aval.programa_id);
            if (aval.unidad_academica_id) formData.append(`aval_${idx}_unidad_id`, aval.unidad_academica_id);
          }
        });
      }
      
      if (form.acta_comite_pdf) {
        formData.append("acta_comite_pdf", form.acta_comite_pdf);
      }

      console.log('📤 EditEvent: Enviando FormData al backend');
      const result = await updateEvent(id, formData);
      console.log('📥 EditEvent: Respuesta del backend:', result);

      if (result.success) {
        setSuccess("Evento actualizado exitosamente 🎉");
        setTimeout(() => {
          console.log('🔄 EditEvent: Redirigiendo a detalles del evento');
          navigate(`/events/${id}`);
        }, 1500);
      } else {
        console.error('❌ EditEvent: Error en la respuesta:', result.message);
        if (result.errors && Array.isArray(result.errors)) {
          setError(result.errors.join('. '));
        } else {
          setError(result.message || "Error al actualizar el evento");
        }
      }
    } catch (err) {
      console.error("❌ EditEvent: Error al actualizar evento:", err);
      const errorData = err.response?.data;
      let errorMessage = "Error en el servidor";
      
      if (errorData) {
        if (errorData.errors && Array.isArray(errorData.errors)) {
          errorMessage = errorData.errors.join('. ');
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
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
    if (!event || !user) return false;
    
    // Secretarios y administradores pueden editar cualquier evento
    if (canManageEvents()) return true;
    
    // Solo el creador del evento puede editarlo (si es organizador)
    if (isOrganizer() && event.creador_id && user.id === event.creador_id) {
      // Además, el evento debe estar en estado 'borrador' o 'rechazado'
      if (event.estado === 'borrador' || event.estado === 'rechazado') {
        return true;
      }
    }
    
    return false;
  };

  // Evitar navegar durante render; hacer la comprobación después de cargar
  useEffect(() => {
    if (!loading && event) {
      if (!canEditThisEvent()) {
        console.log('❌ EditEvent: Usuario no tiene permisos para editar este evento');
        console.log('👤 Usuario ID:', user?.id);
        console.log('📝 Evento creador_id:', event.creador_id);
        console.log('📊 Estado del evento:', event.estado);
        console.log('🔐 Es organizador:', isOrganizer());
        console.log('🔐 Puede gestionar eventos:', canManageEvents());
        navigate("/events");
      } else {
        console.log('✅ EditEvent: Usuario tiene permisos para editar este evento');
      }
    }
  }, [loading, event, user, navigate]);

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

  // Calcular programas únicos para mostrar avales
  const programasRequeridos = calculateRequiredAvales();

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
            <label htmlFor="fecha">Fecha del Evento *</label>
            <input
              type="date"
              id="fecha"
              name="fecha"
              value={form.fecha}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="hora_inicio">Hora de Inicio *</label>
            <input
              type="time"
              id="hora_inicio"
              name="hora_inicio"
              value={form.hora_inicio}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="hora_fin">Hora de Fin *</label>
            <input
              type="time"
              id="hora_fin"
              name="hora_fin"
              value={form.hora_fin}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="unidades_academicas_ids">Unidades Académicas *</label>
            <select
              id="unidades_academicas_ids"
              name="unidades_academicas_ids"
              onChange={(e) => {
                const selectedId = parseInt(e.target.value);
                if (selectedId === 0) return;
                const currentIds = form.unidades_academicas_ids;
                if (!currentIds.includes(selectedId)) {
                  setForm({ ...form, unidades_academicas_ids: [...currentIds, selectedId] });
                }
              }}
              disabled={loadingUnits}
              defaultValue=""
            >
              <option value="">Seleccionar unidad académica (obligatorio)</option>
              {academicUnits
                .filter(unit => !form.unidades_academicas_ids.includes(unit.id))
                .map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.nombre}
                  </option>
                ))}
            </select>
            {form.unidades_academicas_ids.length > 0 && (
              <div className="selected-organizations">
                <p>Unidades seleccionadas:</p>
                <ul>
                  {form.unidades_academicas_ids.map(id => {
                    const unit = academicUnits.find(u => u.id === id);
                    return unit ? (
                      <li key={id}>
                        {unit.nombre}
                        <button 
                          type="button" 
                          onClick={() => {
                            setForm({ 
                              ...form, 
                              unidades_academicas_ids: form.unidades_academicas_ids.filter(uId => uId !== id),
                              responsables: form.responsables.filter(r => r.unidad_academica_id !== id)
                            });
                          }}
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
          <div className="form-group">
            <label htmlFor="lugar_id">Lugar *</label>
            <select
              id="lugar_id"
              name="lugar_id"
              value={form.lugar_id}
              onChange={handleChange}
              required
              disabled={loadingLugares}
            >
              <option value="">Seleccionar lugar</option>
              {lugares.map((lugar) => (
                <option key={lugar.id} value={lugar.id}>
                  {lugar.nombre} (Capacidad máxima: {lugar.capacidad_max})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="capacidad_esperada">Capacidad Esperada *</label>
            <input
              type="number"
              id="capacidad_esperada"
              name="capacidad_esperada"
              value={form.capacidad_esperada}
              onChange={handleChange}
              required
              min="1"
              placeholder="Ej: 100"
            />
            {form.lugar_id && lugares.find(l => l.id === parseInt(form.lugar_id)) && (
              <small style={{color: '#666', fontSize: '12px', marginTop: '4px', display: 'block'}}>
                Capacidad máxima del lugar: {lugares.find(l => l.id === parseInt(form.lugar_id)).capacidad_max}
              </small>
            )}
          </div>
        </div>

        {/* Sección de Responsables por Unidad Académica */}
        {form.unidades_academicas_ids.length > 0 && (
          <div className="form-group">
            <label>Responsables por Unidad Académica *</label>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>
              Debe seleccionar al menos un responsable (docente o estudiante) para cada unidad académica seleccionada.
            </p>
            {form.unidades_academicas_ids.map((unidadId) => {
              const unidad = academicUnits.find(u => u.id === unidadId);
              const responsablesUnidad = form.responsables.filter(r => r.unidad_academica_id === unidadId);
              
              return (
                <div key={unidadId} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
                  <h4 style={{ marginTop: 0, marginBottom: '10px' }}>{unidad?.nombre || `Unidad ${unidadId}`}</h4>
                  
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                    <select
                      onChange={(e) => {
                        const usuarioId = parseInt(e.target.value);
                        if (usuarioId === 0) return;
                        
                        const esEstudiante = estudiantes.find(e => e.id === usuarioId);
                        const esDocente = docentes.find(d => d.id === usuarioId);
                        const rolResponsable = esEstudiante ? 'estudiante' : esDocente ? 'docente' : null;
                        
                        if (rolResponsable) {
                          const nuevoResponsable = {
                            usuario_id: usuarioId,
                            unidad_academica_id: unidadId,
                            rol_responsable: rolResponsable
                          };
                          
                          const existe = form.responsables.some(r => 
                            r.usuario_id === usuarioId && r.unidad_academica_id === unidadId
                          );
                          
                          if (!existe) {
                            setForm({
                              ...form,
                              responsables: [...form.responsables, nuevoResponsable]
                            });
                          }
                        }
                        e.target.value = "";
                      }}
                      disabled={loadingUsers}
                      style={{ flex: 1, minWidth: '200px' }}
                    >
                      <option value="">Seleccionar responsable...</option>
                      <optgroup label="Estudiantes">
                        {estudiantes
                          .filter(e => !form.responsables.some(r => r.usuario_id === e.id && r.unidad_academica_id === unidadId))
                          .map(estudiante => (
                            <option key={estudiante.id} value={estudiante.id}>
                              {estudiante.nombre} (Estudiante)
                            </option>
                          ))}
                      </optgroup>
                      <optgroup label="Docentes">
                        {docentes
                          .filter(d => !form.responsables.some(r => r.usuario_id === d.id && r.unidad_academica_id === unidadId))
                          .map(docente => (
                            <option key={docente.id} value={docente.id}>
                              {docente.nombre} (Docente)
                            </option>
                          ))}
                      </optgroup>
                    </select>
                  </div>
                  
                  {responsablesUnidad.length > 0 && (
                    <div>
                      <p style={{ fontSize: '13px', marginBottom: '8px', fontWeight: 'bold' }}>Responsables seleccionados:</p>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {responsablesUnidad.map((responsable, index) => {
                          const usuario = [...estudiantes, ...docentes].find(u => u.id === responsable.usuario_id);
                          return (
                            <li key={index} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              padding: '8px',
                              marginBottom: '5px',
                              backgroundColor: '#f5f5f5',
                              borderRadius: '4px'
                            }}>
                              <span>
                                {usuario?.nombre || `Usuario ${responsable.usuario_id}`} 
                                <span style={{ color: '#666', marginLeft: '8px' }}>
                                  ({responsable.rol_responsable === 'estudiante' ? 'Estudiante' : 'Docente'})
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setForm({
                                    ...form,
                                    responsables: form.responsables.filter(r => 
                                      !(r.usuario_id === responsable.usuario_id && r.unidad_academica_id === unidadId)
                                    )
                                  });
                                }}
                                style={{
                                  background: '#ff4444',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  padding: '4px 8px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                ✕
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  
                  {responsablesUnidad.length === 0 && (
                    <p style={{ fontSize: '12px', color: '#ff4444', fontStyle: 'italic' }}>
                      ⚠ Debe seleccionar al menos un responsable para esta unidad académica
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="form-row">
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
                  {form.organizaciones_externas_ids.map(id => {
                    const org = organizations.find(o => o.id === id);
                    return org ? (
                      <li key={id}>
                        {org.nombre}
                        <button 
                          type="button" 
                          onClick={() => removeOrganization(id)}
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

        {/* Sección de Avales por Programa Académico */}
        {programasRequeridos.length > 0 && (
          <div className="form-group">
            <label>Avales por Programa Académico *</label>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>
              Debe proporcionar un aval (PDF) por cada programa académico único de los organizadores estudiantes.
              {form.avales.length > 0 && ' Puede reemplazar los avales existentes subiendo nuevos archivos.'}
            </p>
            {programasRequeridos.map((programaId) => {
              const programa = programas.find(p => p.id === programaId);
              const avalExistente = form.avales.find(a => a.programa_id === programaId);
              
              return (
                <div key={programaId} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
                  <h4 style={{ marginTop: 0, marginBottom: '10px' }}>
                    {programa?.nombre || `Programa ID ${programaId}`}
                  </h4>
                  <div className="form-group">
                    <label htmlFor={`aval_${programaId}_pdf`}>Aval PDF *</label>
                    <input
                      type="file"
                      id={`aval_${programaId}_pdf`}
                      name={`aval_${programaId}_pdf`}
                      accept=".pdf"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const nuevosAvales = form.avales.filter(a => a.programa_id !== programaId);
                          nuevosAvales.push({
                            programa_id: programaId,
                            unidad_academica_id: null,
                            archivo_pdf: file
                          });
                          setForm({ ...form, avales: nuevosAvales });
                        }
                      }}
                    />
                    {avalExistente && (
                      <small style={{ color: '#28a745', display: 'block', marginTop: '4px' }}>
                        {avalExistente.archivo_pdf ? 
                          `✓ Archivo seleccionado: ${avalExistente.archivo_pdf.name || 'Archivo PDF'}` :
                          `✓ Aval existente en el sistema (puede reemplazarlo subiendo un nuevo archivo)`
                        }
                      </small>
                    )}
                    <small style={{ color: '#666', fontSize: '12px', display: 'block', marginTop: '4px' }}>
                      Formatos permitidos: PDF (máximo 5MB)
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="acta_comite_pdf">Acta de Comité PDF</label>
            <input
              type="file"
              id="acta_comite_pdf"
              name="acta_comite_pdf"
              accept=".pdf"
              onChange={handleFileChange}
            />
            <small>Puede reemplazar el acta existente subiendo un nuevo archivo. Si no selecciona un archivo, se mantendrá el actual.</small>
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
