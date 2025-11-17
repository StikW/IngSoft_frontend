// src/pages/CreateEvent.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createEvent, getAllAcademicUnits } from "../services/eventService";
import { getAllOrganizations } from "../services/organizationService";
import { getAllLugares } from "../services/lugarService";
import { getStoredUser } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import "./CreateEvent.css";

const CreateEvent = () => {
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    tipo: "academico",
    fecha_inicio: "",
    fecha_fin: "",
    lugar_id: "",
    capacidad_esperada: "",
    unidad_academica_id: "",
    organizaciones_externas_ids: [],
    acta_comite_pdf: null
  });

  const [organizations, setOrganizations] = useState([]);
  const [academicUnits, setAcademicUnits] = useState([]);
  const [lugares, setLugares] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [loadingLugares, setLoadingLugares] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = getStoredUser();

  useEffect(() => {
    loadOrganizations();
    loadAcademicUnits();
    loadLugares();
  }, []);

  const loadOrganizations = async () => {
    try {
      setLoadingOrgs(true);
      const result = await getAllOrganizations(); // Cargar todas las organizaciones
      if (result.success) {
        setOrganizations(result.data.organizations);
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleOrganizationChange = (e) => {
    const selectedId = parseInt(e.target.value);
    if (selectedId === 0) return; // Si selecciona "Seleccionar..."
    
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
    setLoading(true);

    // Validación
    if (!form.titulo || !form.descripcion || !form.fecha_inicio || !form.fecha_fin || !form.lugar_id || !form.capacidad_esperada || !form.unidad_academica_id) {
      setError("Los campos título, descripción, fechas, lugar, capacidad esperada y unidad académica son obligatorios");
      setLoading(false);
      return;
    }

    // Validar capacidad esperada
    const capacidad = parseInt(form.capacidad_esperada);
    if (isNaN(capacidad) || capacidad <= 0) {
      setError("La capacidad esperada debe ser un número mayor a 0");
      setLoading(false);
      return;
    }

    // Validar capacidad vs capacidad máxima del lugar
    const lugarSeleccionado = lugares.find(l => l.id === parseInt(form.lugar_id));
    if (lugarSeleccionado && capacidad > lugarSeleccionado.capacidad_max) {
      setError(`La capacidad esperada (${capacidad}) no puede superar la capacidad máxima del lugar (${lugarSeleccionado.capacidad_max})`);
      setLoading(false);
      return;
    }

    // Validar fechas
    if (new Date(form.fecha_inicio) >= new Date(form.fecha_fin)) {
      setError("La fecha de inicio debe ser anterior a la fecha de fin");
      setLoading(false);
      return;
    }

    // Validar que se seleccione al menos una organización externa
    if (!form.organizaciones_externas_ids || form.organizaciones_externas_ids.length === 0) {
      setError("Debe seleccionar al menos una organización externa");
      setLoading(false);
      return;
    }

    // Validar que se proporcione el acta de comité PDF obligatorio
    if (!form.acta_comite_pdf) {
      setError("El acta de comité PDF es obligatorio");
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("titulo", form.titulo);
      formData.append("descripcion", form.descripcion);
      formData.append("tipo", form.tipo);
      formData.append("fecha_inicio", form.fecha_inicio);
      formData.append("fecha_fin", form.fecha_fin);
      formData.append("lugar_id", form.lugar_id);
      formData.append("capacidad_esperada", form.capacidad_esperada);
      formData.append("unidad_academica_id", form.unidad_academica_id);
      if (form.organizaciones_externas_ids.length > 0) {
        // Enviar como string separado por comas para FormData
        formData.append("organizaciones_externas_ids", form.organizaciones_externas_ids.join(','));
      }
      if (form.acta_comite_pdf) {
        formData.append("acta_comite_pdf", form.acta_comite_pdf);
      }

      const result = await createEvent(formData);

      if (result.success) {
        alert("Evento creado exitosamente 🎉");
        navigate("/events");
      } else {
        setError(result.message || "Error al crear el evento");
      }
    } catch (err) {
      console.error("Error al crear evento:", err);
      setError(err.message || "Error en el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-container">
      <MainNavbar />
      
      <div className="create-event-content content-with-navbar">
        <div className="form-header">
          <h1>Crear Nuevo Evento</h1>
          <button 
            className="btn-back" 
            onClick={() => navigate("/events")}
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
            <label htmlFor="unidad_academica_id">Unidad Académica *</label>
            <select
              id="unidad_academica_id"
              name="unidad_academica_id"
              value={form.unidad_academica_id}
              onChange={handleChange}
              required
              disabled={loadingUnits}
            >
              <option value="">Seleccionar unidad académica</option>
              {academicUnits.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.nombre}
                </option>
              ))}
            </select>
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
              <small style={{color: '#666', fontSize: '12px', marginTop: '4px'}}>
                Capacidad máxima del lugar: {lugares.find(l => l.id === parseInt(form.lugar_id)).capacidad_max}
              </small>
            )}
          </div>
        </div>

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

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="acta_comite_pdf">Acta de Comité PDF *</label>
            <input
              type="file"
              id="acta_comite_pdf"
              name="acta_comite_pdf"
              accept=".pdf"
              onChange={handleFileChange}
              required
            />
            <small>Acta de aprobación del comité</small>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-cancel"
            onClick={() => navigate("/events")}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn-submit"
            disabled={loading}
          >
            {loading ? "Creando..." : "Crear Evento"}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default CreateEvent;
