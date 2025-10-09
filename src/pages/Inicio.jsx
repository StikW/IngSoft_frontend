import React from "react";
import "./Inicio.css";
import MainNavbar from "../components/MainNavbar";

const Inicio = () => {
  return (
    <div className="main-container">
      <MainNavbar />

      {/* Contenido principal */}
      <div className="content content-with-navbar">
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
