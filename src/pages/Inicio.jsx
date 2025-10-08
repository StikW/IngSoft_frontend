import React from "react";
import "./Inicio.css";
import { useNavigate } from "react-router-dom";
import { getStoredUser, logoutUser } from "../services/authService";

const Inicio = () => {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    logoutUser();
  };

  return (
    <div className="main-container">
      {/* Barra de navegación */}
      <nav className="navbar">
        <div className="nav-left">
          <button className="nav-btn active" onClick={() => navigate("/inicio")}>
            Inicio
          </button>
          <button className="nav-btn" onClick={() => navigate("/organizations")}>
            Organizaciones
          </button>
          <button className="nav-btn" onClick={() => navigate("/events")}>
            Eventos
          </button>
        </div>

        <div className="nav-right">
          <span className="user-info">
            Hola, {user?.nombre} ({user?.rol})
          </span>
          <img
            src="./campana.png"
            alt="Notificaciones"
            className="icon"
          />
          <img
            src="./perfil.png"
            alt="Perfil"
            className="profile-img"
            onClick={() => navigate("/EditarPerfil")}
          />
          <button className="logout-btn" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </nav>

      {/* Contenido principal */}
      <div className="content">
        <h1>Nuestra agenda de eventos para esta semana</h1>

        <div className="cards">
          <div className="card">
            <img src="./tecnologia.jpg" alt="Tecnología" />
            <button>Tecnología &gt;</button>
          </div>

          <div className="card">
            <img src="./juegos.jpg" alt="Juegos" />
            <button>Juegos &gt;</button>
          </div>

          <div className="card">
            <img src="./musica.jpg" alt="Música" />
            <button>Música &gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inicio;
