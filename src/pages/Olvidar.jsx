import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "../services/authService";
import "./Olvidar.css";

const Olvidar = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Por favor ingresa tu correo electrónico.");
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Por favor ingresa un correo electrónico válido.");
      return;
    }

    setLoading(true);

    try {
      const result = await forgotPassword(email);
      
      if (result.success) {
        setMessage("✅ Se ha enviado un correo con tus credenciales de acceso. Por favor revisa tu bandeja de entrada.");
        
        // Redirige al login después de 5 segundos
        setTimeout(() => {
          navigate("/login");
        }, 5000);
      } else {
        setError(result.message || "Error al enviar el correo de recuperación.");
      }
    } catch (err) {
      console.error("Error en recuperación de contraseña:", err);
      setError(err.message || "Error al conectar con el servidor. Por favor intenta más tarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="olvidar-wrapper">
      <div className="olvidar-card">
        {/* Botón cerrar */}
        <button className="btn-close" onClick={() => navigate("/login")}>
          ✕
        </button>

        <h2 className="olvidar-title">Recuperación de Credenciales</h2>

        <form onSubmit={handleSubmit}>
          <label className="field-label">Correo electrónico *</label>
          <input
            className="field-input"
            type="email"
            placeholder="Ingrese su correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />

          <button 
            className="btn-submit" 
            type="submit"
            disabled={loading}
          >
            {loading ? "Enviando..." : "Enviar Credenciales"}
          </button>
        </form>

        {error && <p className="error-text" style={{color: '#ff4444', marginTop: '10px'}}>{error}</p>}
        {message && <p className="notif-text" style={{color: '#28a745', marginTop: '10px'}}>{message}</p>}

        <p className="info-text">
          Ingresa tu correo electrónico y recibirás un email con tus credenciales de acceso (usuario y contraseña temporal).
          <br />
          <strong>Importante:</strong> La contraseña será temporal, te recomendamos cambiarla después de iniciar sesión.
        </p>
      </div>
    </div>
  );
};

export default Olvidar;
