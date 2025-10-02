import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    correo: "",
    codigo: "",
    password: "",
    rol: "Estudiante",
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.nombre || !form.apellidos || !form.correo || !form.codigo || !form.password) {
      setError("Todos los campos son obligatorios");
      return;
    }

    alert("Registro exitoso 🎉");
    setError("");
  };

  return (
    <div className="register-container">
      {/* Botón cerrar arriba */}
      <button className="btn-close" onClick={() => navigate("/login")}>
        ✕
      </button>

      <h2>Crear cuenta</h2>

      <form className="register-form" onSubmit={handleSubmit}>
        <div className="row">
          <input
            className="field-input"
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={form.nombre}
            onChange={handleChange}
          />
          <input
            className="field-input"
            type="text"
            name="apellidos"
            placeholder="Apellido(s)"
            value={form.apellidos}
            onChange={handleChange}
          />
        </div>

        <div className="row">
          <input
            className="field-input"
            type="email"
            name="correo"
            placeholder="Correo Institucional"
            value={form.correo}
            onChange={handleChange}
          />
          <input
            className="field-input"
            type="text"
            name="codigo"
            placeholder="Código"
            value={form.codigo}
            onChange={handleChange}
          />
        </div>

        <div className="row">
          <input
            className="field-input"
            type="password"
            name="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={handleChange}
          />
          <select
            className="field-input"
            name="rol"
            value={form.rol}
            onChange={handleChange}
          >
            <option value="Estudiante">Estudiante</option>
            <option value="Docente">Docente</option>
            <option value="Administrador">Administrador</option>
          </select>
        </div>

        <button className="btn-submit" type="submit">
          Crear cuenta
        </button>

        {error && <p className="error-text">{error}</p>}
      </form>

      <div className="extra-links">
        <p>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
