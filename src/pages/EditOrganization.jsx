import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getOrganizationById, updateOrganization } from "../services/organizationService";
import MainNavbar from "../components/MainNavbar";
import "./EditOrganization.css";

const EditOrganization = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nit: "",
    nombre: "",
    representante_legal: "",
    representante_asiste: false,
    telefono: "",
    ubicacion: "",
    sector_economico: "",
    actividad_principal: "",
    certificado_pdf: null
  });
  const [currentPdfFile, setCurrentPdfFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadOrganization();
  }, [id]);

  const loadOrganization = async () => {
    try {
      setLoading(true);
      const result = await getOrganizationById(id);
      
      if (result.success) {
        const org = result.data.organization;
        setForm({
          nit: org.nit || "",
          nombre: org.nombre || "",
          representante_legal: org.representante_legal || "",
          representante_asiste: org.representante_asiste || false,
          telefono: org.telefono || "",
          ubicacion: org.ubicacion || "",
          sector_economico: org.sector_economico || "",
          actividad_principal: org.actividad_principal || "",
          certificado_pdf: null
        });
        setCurrentPdfFile(org.certificado_pdf || null);
      } else {
        setError(result.message || "Error al cargar la organización");
      }
    } catch (err) {
      setError("Error al cargar los datos de la organización");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Validación especial para teléfono - solo números
    if (name === 'telefono') {
      // Remover cualquier carácter que no sea número
      const numericValue = value.replace(/[^0-9]/g, '');
      setForm({ ...form, [name]: numericValue });
    } else if (type === 'checkbox') {
      setForm({ ...form, [name]: checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, certificado_pdf: file });
    }
  };

  const removeCertificate = () => {
    setForm({ ...form, certificado_pdf: null });
    setCurrentPdfFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    // Validación básica
    if (!form.nit.trim() || !form.nombre.trim() || !form.representante_legal.trim()) {
      setError("El NIT, nombre y representante legal son campos obligatorios");
      setSaving(false);
      return;
    }

    // Validar formato del NIT (formato colombiano: 123456789-1)
    const nitRegex = /^\d{9}-\d{1}$/;
    if (!nitRegex.test(form.nit)) {
      setError("El NIT debe tener el formato correcto (ej: 900123456-1)");
      setSaving(false);
      return;
    }

    // Validar teléfono si se proporciona - solo números y longitud mínima
    if (form.telefono && form.telefono.length > 0 && form.telefono.length < 7) {
      setError("El número de teléfono debe tener al menos 7 dígitos");
      setSaving(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("nit", form.nit);
      formData.append("nombre", form.nombre);
      formData.append("representante_legal", form.representante_legal);
      formData.append("representante_asiste", form.representante_asiste);
      formData.append("telefono", form.telefono);
      formData.append("ubicacion", form.ubicacion);
      formData.append("sector_economico", form.sector_economico);
      formData.append("actividad_principal", form.actividad_principal);
      
      if (form.certificado_pdf) {
        formData.append("certificado_pdf", form.certificado_pdf);
      }

      const result = await updateOrganization(id, formData);
      
      if (result.success) {
        setSuccess("✅ Organización actualizada exitosamente");
        setTimeout(() => {
          navigate(`/organizations/${id}`);
        }, 2000);
      } else {
        setError(result.message || "Error al actualizar la organización");
      }
    } catch (err) {
      console.error("Error actualizando organización:", err);
      setError(err.message || "Error al actualizar la organización");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-organization-container">
        <MainNavbar />
        <div className="edit-organization-content content-with-navbar">
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Cargando información de la organización...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !form.nombre) {
    return (
      <div className="edit-organization-container">
        <MainNavbar />
        <div className="edit-organization-content content-with-navbar">
          <div className="error-message">
            <h2>Error</h2>
            <p>{error}</p>
            <button onClick={() => navigate("/organizations")} className="btn-primary">
              Volver a Organizaciones
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-organization-container">
      <MainNavbar />
      
      <div className="edit-organization-content content-with-navbar">
        {/* Header */}
        <div className="form-header">
          <div className="header-info">
            <h1>Editar Organización</h1>
            <p>Modifica la información de la organización externa</p>
          </div>
          <button 
            className="btn-back"
            onClick={() => navigate(`/organizations/${id}`)}
          >
            ← Volver
          </button>
        </div>

        {/* Formulario */}
        <div className="organization-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Información básica */}
              <div className="form-section">
                <h3>Información Básica</h3>
                
                <div className="form-group">
                  <label htmlFor="nit">NIT *</label>
                  <input
                    type="text"
                    id="nit"
                    name="nit"
                    value={form.nit}
                    onChange={handleChange}
                    required
                    placeholder="Ej: 900123456-1"
                    maxLength="11"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="nombre">Nombre de la Organización *</label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Empresa Tech S.A.S"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="representante_legal">Representante Legal *</label>
                  <input
                    type="text"
                    id="representante_legal"
                    name="representante_legal"
                    value={form.representante_legal}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Juan Pérez"
                  />
                </div>

                <div className="form-group">
            <label htmlFor="representante_asiste" style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
              <input
                type="checkbox"
                id="representante_asiste"
                name="representante_asiste"
                checked={form.representante_asiste}
                onChange={handleChange}
              />
              <span>El representante legal asistirá al evento</span>
            </label>
                </div>

                <div className="form-group">
                  <label htmlFor="telefono">Teléfono</label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    placeholder="Ej: 3001234567"
                  />
                </div>
              </div>

              {/* Información adicional */}
              <div className="form-section">
                <h3>Información Adicional</h3>
                
                <div className="form-group">
                  <label htmlFor="ubicacion">Ubicación</label>
                  <input
                    type="text"
                    id="ubicacion"
                    name="ubicacion"
                    value={form.ubicacion}
                    onChange={handleChange}
                    placeholder="Ej: Calle 123 #45-67, Bogotá"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="sector_economico">Sector Económico</label>
                  <select
                    id="sector_economico"
                    name="sector_economico"
                    value={form.sector_economico}
                    onChange={handleChange}
                  >
                    <option value="">Seleccionar sector</option>
                    <option value="Tecnología">Tecnología</option>
                    <option value="Educación">Educación</option>
                    <option value="Salud">Salud</option>
                    <option value="Financiero">Financiero</option>
                    <option value="Manufactura">Manufactura</option>
                    <option value="Servicios">Servicios</option>
                    <option value="Comercio">Comercio</option>
                    <option value="Construcción">Construcción</option>
                    <option value="Agropecuario">Agropecuario</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="actividad_principal">Actividad Principal</label>
                  <input
                    type="text"
                    id="actividad_principal"
                    name="actividad_principal"
                    value={form.actividad_principal}
                    onChange={handleChange}
                    placeholder="Ej: Desarrollo de software"
                  />
                </div>
              </div>
            </div>

            {/* Sección de documentos */}
            <div className="form-section">
              <h3>Documentos</h3>
              
              <div className="form-group">
                <label htmlFor="certificado_pdf">Certificado PDF</label>
                <div className="file-input-container">
                  <input
                    type="file"
                    id="certificado_pdf"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  <label htmlFor="certificado_pdf" className="file-input-label">
                    📄 {form.certificado_pdf ? 'Cambiar archivo' : 'Seleccionar archivo PDF'}
                  </label>
                </div>
                
                {(form.certificado_pdf || currentPdfFile) && (
                  <div className="current-file">
                    <span className="file-name">
                      📄 {form.certificado_pdf ? form.certificado_pdf.name : (currentPdfFile ? currentPdfFile.split('/').pop() : '')}
                    </span>
                    <button 
                      type="button" 
                      className="btn-remove-file"
                      onClick={removeCertificate}
                    >
                      ✕ Quitar
                    </button>
                  </div>
                )}
                
                <small className="form-help">
                  Sube un archivo PDF del certificado de la organización. Máximo 10MB.
                </small>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="form-actions">
              <button 
                type="button" 
                className="btn-cancel"
                onClick={() => navigate(`/organizations/${id}`)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className="btn-save"
                disabled={saving}
              >
                {saving ? "Guardando..." : "Guardar Cambios"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditOrganization;
