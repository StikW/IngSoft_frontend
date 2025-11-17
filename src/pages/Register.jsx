import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import { getAllPrograms, getAllFaculties } from "../services/academicService";
import "./Register.css";

const Register = () => {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    programa_academico_id: "",
    facultad_id: "",
    contrasena: "",
    rol_id: 1, // Por defecto estudiante
  });

  const [programs, setPrograms] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [loadingFaculties, setLoadingFaculties] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loadPrograms = async () => {
    try {
      setLoadingPrograms(true);
      const result = await getAllPrograms();
      if (result.success) {
        setPrograms(result.data.programs || []);
      } else {
        console.error("Error al cargar programas:", result.message);
      }
    } catch (err) {
      console.error("Error al cargar programas:", err);
      // Mostrar error al usuario si es necesario
      if (err.response?.status === 401) {
        console.warn("No autenticado, pero esto es normal en registro");
      }
    } finally {
      setLoadingPrograms(false);
    }
  };

  const loadFaculties = async () => {
    try {
      setLoadingFaculties(true);
      const result = await getAllFaculties();
      if (result.success) {
        setFaculties(result.data.faculties || []);
      } else {
        console.error("Error al cargar facultades:", result.message);
      }
    } catch (err) {
      console.error("Error al cargar facultades:", err);
      // Mostrar error al usuario si es necesario
      if (err.response?.status === 401) {
        console.warn("No autenticado, pero esto es normal en registro");
      }
    } finally {
      setLoadingFaculties(false);
    }
  };

  // Cargar programas al montar el componente si es estudiante
  useEffect(() => {
    if (form.rol_id === 1) {
      loadPrograms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cargar programas y facultades cuando cambie el rol
  useEffect(() => {
    if (form.rol_id === 1) {
      // Estudiante: cargar programas
      loadPrograms();
      setForm(prev => ({ ...prev, facultad_id: "", programa_academico_id: "" })); // Limpiar facultad
    } else if (form.rol_id === 2) {
      // Docente: cargar facultades
      loadFaculties();
      setForm(prev => ({ ...prev, programa_academico_id: "", facultad_id: "" })); // Limpiar programa
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.rol_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validación especial para teléfono - solo números
    if (name === 'telefono') {
      // Remover cualquier carácter que no sea número
      const numericValue = value.replace(/[^0-9]/g, '');
      setForm({ ...form, [name]: numericValue });
    } else if (name === 'rol_id') {
      // Cuando cambia el rol, limpiar programa_id y facultad_id
      const newRolId = parseInt(value);
      setForm({ 
        ...form, 
        rol_id: newRolId,
        programa_academico_id: "",
        facultad_id: ""
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validación simple
    if (!form.nombre || !form.correo || !form.telefono || !form.contrasena) {
      setError("Todos los campos básicos son obligatorios");
      setLoading(false);
      return;
    }

    // Validación según rol
    if (form.rol_id === 1 && !form.programa_academico_id) {
      setError("Debe seleccionar un programa académico");
      setLoading(false);
      return;
    }

    if (form.rol_id === 2 && !form.facultad_id) {
      setError("Debe seleccionar una facultad");
      setLoading(false);
      return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo)) {
      setError("Por favor ingresa un correo válido");
      setLoading(false);
      return;
    }

    // Validar dominio institucional
    if (!form.correo.toLowerCase().endsWith('@uao.edu.co')) {
      setError("Solo se permiten correos electrónicos institucionales (@uao.edu.co)");
      setLoading(false);
      return;
    }

    // Validar contraseña
    if (form.contrasena.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      setLoading(false);
      return;
    }

    // Validar que la contraseña no contenga espacios
    if (form.contrasena.includes(' ')) {
      setError("La contraseña no puede contener espacios");
      setLoading(false);
      return;
    }

    // Validar teléfono - solo números y longitud mínima
    if (!form.telefono || form.telefono.length < 7) {
      setError("El número de teléfono debe tener al menos 7 dígitos");
      setLoading(false);
      return;
    }

    try {
      const result = await registerUser(form);

      if (result.success) {
        alert("Usuario registrado exitosamente 🎉");
        navigate("/login");
      } else {
        setError(result.message || "Error al registrar el usuario");
      }
    } catch (err) {
      console.error("❌ Error en el registro:", err);
      setError(err.message || "Error en el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <button className="btn-close" onClick={() => navigate("/login")}>✕</button>
      
      <div className="register-form">
        <h2>Crear cuenta</h2>

        <form onSubmit={handleSubmit}>
        <div className="row">
          <label className="field-label">Nombre completo</label>
          <input
            className="field-input"
            type="text"
            name="nombre"
            placeholder="Ingrese su nombre completo"
            value={form.nombre}
            onChange={handleChange}
            required
          />
        </div>

        <div className="row">
          <label className="field-label">Correo electrónico institucional</label>
          <input
            className="field-input"
            type="email"
            name="correo"
            placeholder="usuario@uao.edu.co"
            value={form.correo}
            onChange={handleChange}
            required
          />
          <small style={{color: '#666', fontSize: '12px', marginTop: '4px'}}>
            Solo se permiten correos con dominio @uao.edu.co
          </small>
        </div>

        <div className="row">
          <label className="field-label">Número de teléfono</label>
          <input
            className="field-input"
            type="tel"
            name="telefono"
            placeholder="Ej: 3001234567"
            value={form.telefono}
            onChange={handleChange}
            required
          />
        </div>

        <div className="row">
          <label className="field-label">Tipo de Usuario</label>
          <select
            className="field-input"
            name="rol_id"
            value={form.rol_id}
            onChange={handleChange}
            required
          >
            <option value={1}>Estudiante</option>
            <option value={2}>Docente</option>
          </select>
          <small style={{color: '#666', fontSize: '12px', marginTop: '4px'}}>
            Selecciona tu rol institucional. Los secretarios y administradores están preconfigurados.
          </small>
        </div>

        {/* Mostrar select de programas si es estudiante */}
        {form.rol_id === 1 && (
          <div className="row">
            <label className="field-label">Programa Académico *</label>
            <select
              className="field-input"
              name="programa_academico_id"
              value={form.programa_academico_id}
              onChange={handleChange}
              required
              disabled={loadingPrograms}
            >
              <option value="">Seleccionar programa académico</option>
              {programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.nombre}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Mostrar select de facultades si es docente */}
        {form.rol_id === 2 && (
          <div className="row">
            <label className="field-label">Facultad *</label>
            <select
              className="field-input"
              name="facultad_id"
              value={form.facultad_id}
              onChange={handleChange}
              required
              disabled={loadingFaculties}
            >
              <option value="">Seleccionar facultad</option>
              {faculties.map((facultad) => (
                <option key={facultad.id} value={facultad.id}>
                  {facultad.nombre}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="row">
          <label className="field-label">Contraseña</label>
          <input
            className="field-input"
            type="password"
            name="contrasena"
            placeholder="Mínimo 8 caracteres"
            value={form.contrasena}
            onChange={handleChange}
            required
            minLength={8}
          />
        </div>

        <button className="btn-submit" type="submit" disabled={loading}>
          {loading ? "Registrando..." : "Crear cuenta"}
        </button>

          {error && <p className="error-text">{error}</p>}
        </form>

        <div className="extra-links">
          <p>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
