import React, { useState, useEffect } from "react";
import "./EditarPerfil.css";

const EditarPerfil = () => {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    // Aquí podrías traer los datos del usuario desde el backend
    const userData = {
      nombre: "Carlos",
      apellido: "Pérez",
      telefono: "3110000001",
      email: "carlos.perez@uni.edu",
    };
    setNombre(userData.nombre);
    setApellido(userData.apellido);
    setTelefono(userData.telefono);
    setEmail(userData.email);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMensaje("✅ Perfil actualizado correctamente");
  };

  return (
    <div className="perfil-container">
      <h1>Editar Perfil</h1>

      <form className="perfil-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre:</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Apellido:</label>
          <input
            type="text"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Teléfono:</label>
          <input
            type="text"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Correo electrónico:</label>
          <input
            type="email"
            value={email}
            disabled
          />
        </div>

        <button type="submit" className="btn-guardar">
          Guardar cambios
        </button>

        {mensaje && <p className="mensaje-exito">{mensaje}</p>}
      </form>
    </div>
  );
};
export default EditarPerfil;