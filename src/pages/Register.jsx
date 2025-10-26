import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import "./Register.css";

const Register = () => {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    contrasena: "",
    rol_id: 1, // Por defecto estudiante
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validación especial para teléfono - solo números
    if (name === 'telefono') {
      // Remover cualquier carácter que no sea número
      const numericValue = value.replace(/[^0-9]/g, '');
      setForm({ ...form, [name]: numericValue });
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
      setError("Todos los campos son obligatorios");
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
    if (form.contrasena.length < 4) {
      setError("La contraseña debe tener al menos 4 caracteres");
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

        <div className="row">
          <label className="field-label">Contraseña</label>
          <input
            className="field-input"
            type="password"
            name="contrasena"
            placeholder="Mínimo 4 caracteres"
            value={form.contrasena}
            onChange={handleChange}
            required
            minLength={4}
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
