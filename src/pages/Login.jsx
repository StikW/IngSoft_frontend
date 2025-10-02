import React, { useState } from "react";
import { Link } from "react-router-dom"; // 👈 importar Link
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (email === "admin@uni.edu" && password === "123456") {
      alert("Inicio de sesión exitoso 🚀");
    } else {
      setError("Correo o contraseña incorrectos");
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
              ¿Olvidó su contraseña? {<Link to="/olvidar">Click aquí</Link>} {/* 👈 cambia a Link */}
            </p>
            <p>
              ¿No tiene cuenta?{" "}
              <Link to="/register">Regístrate aquí</Link> {/* 👈 cambia a Link */}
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
