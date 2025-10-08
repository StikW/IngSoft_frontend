import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; 
import axios from "axios"; // 👈 Importa axios
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:3000/api/auth/login", {
        email,
        password,
      });

      if (res.data.success) {
        alert("Inicio de sesión exitoso 🚀");

        // Guarda el token JWT
        localStorage.setItem("token", res.data.data.token);

        // Redirige a la página principal
        navigate("/inicio");
      } else {
        setError(res.data.message || "Credenciales incorrectas");
      }
    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      setError(err.response?.data?.message || "Error en el servidor");
    }
  };

  return (
    <div className="page-wrapper">
      <div className="login-card">
        <h2 className="login-title">Iniciar sesión</h2>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field-label">Correo electrónico</label>
          <input
            className="field-input"
            type="email"
            placeholder="Ingrese su correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="field-label">Contraseña</label>
          <input
            className="field-input"
            type="password"
            placeholder="Ingrese su contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="extra-links">
            <p>
              ¿Olvidó su contraseña? <Link to="/olvidar">Click aquí</Link>
            </p>
            <p>
              ¿No tiene cuenta? <Link to="/register">Regístrate aquí</Link>
            </p>
          </div>

          <button className="btn-login" type="submit">
            Iniciar sesión
          </button>

          {error && <p className="error-text">{error}</p>}
        </form>
      </div>
    </div>
  );
};

export default Login;
