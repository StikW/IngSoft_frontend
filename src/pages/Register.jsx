import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Register.css";

const Register = () => {
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    email: "",
    telefono: "",
    password: "",
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validación simple
    if (!form.nombre || !form.apellidos || !form.email || !form.telefono || !form.password) {
      setError("Todos los campos son obligatorios");
      return;
    }

    try {
      // Llamar al backend
      const res = await axios.post("http://localhost:3000/api/auth/register", form, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.data.success) {
        alert("Usuario registrado exitosamente 🎉");
        navigate("/login");
      } else {
        setError(res.data.message || "Error al registrar el usuario");
      }
    } catch (err) {
      console.error("❌ Error en el registro:", err);
      setError(err.response?.data?.message || "Error en el servidor");
    }
  };

  return (
    <div className="register-container">
      <button className="btn-close" onClick={() => navigate("/login")}>✕</button>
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
            name="email"
            placeholder="Correo Institucional"
            value={form.email}
            onChange={handleChange}
          />
          <input
            className="field-input"
            type="text"
            name="telefono"
            placeholder="Teléfono"
            value={form.telefono}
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
