import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getStoredUser, updateProfile } from "../services/authService";
import MainNavbar from "../components/MainNavbar";
import "./EditarPerfil.css";

const EditarPerfil = () => {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [rol, setRol] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      // Primero intentar obtener datos actualizados del backend
      try {
        const result = await getCurrentUser();
        if (result.success && result.user) {
          const user = result.user;
          setNombre(user.nombre || "");
          setTelefono(user.telefono || "");
          setCorreo(user.correo || "");
          setRol(user.rol || "");
        }
      } catch (error) {
        // Si falla el backend, usar datos del localStorage
        console.log("No se pudieron cargar datos del backend, usando localStorage");
        const user = getStoredUser();
        if (user) {
          setNombre(user.nombre || "");
          setTelefono(user.telefono || "");
          setCorreo(user.correo || "");
          setRol(user.rol || "");
        }
      }
    } catch (err) {
      console.error("Error cargando datos del usuario:", err);
      setError("Error al cargar los datos del usuario");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    
    // Validar campos obligatorios
    if (!nombre || nombre.trim().length < 2) {
      setError("El nombre es obligatorio y debe tener al menos 2 caracteres");
      return;
    }

    if (nombre.trim().length > 100) {
      setError("El nombre no puede tener más de 100 caracteres");
      return;
    }

    if (!telefono || telefono.trim().length === 0) {
      setError("El número de teléfono es obligatorio");
      return;
    }

    // Validar teléfono - solo números y longitud mínima
    if (!/^[0-9]+$/.test(telefono)) {
      setError("El teléfono solo puede contener números");
      return;
    }

    if (telefono.length < 7) {
      setError("El número de teléfono debe tener al menos 7 dígitos");
      return;
    }

    // Validar contraseña si se proporciona
    if (nuevaContrasena || confirmarContrasena) {
      if (nuevaContrasena.length < 8) {
        setError("La contraseña debe tener al menos 8 caracteres");
        return;
      }

      if (nuevaContrasena.includes(' ')) {
        setError("La contraseña no puede contener espacios");
        return;
      }

      if (nuevaContrasena !== confirmarContrasena) {
        setError("Las contraseñas no coinciden");
        return;
      }
    }

    setSaving(true);

    try {
      // Preparar datos para actualizar
      const profileData = { nombre, telefono };
      
      // Si se proporciona nueva contraseña, agregarla
      if (nuevaContrasena && nuevaContrasena.length > 0) {
        profileData.nuevaContrasena = nuevaContrasena;
      }
      
      // Actualizar perfil
      const result = await updateProfile(profileData);
      
      if (result.success) {
        setMensaje("✅ Perfil actualizado correctamente");
        
        // Limpiar campos de contraseña
        setNuevaContrasena("");
        setConfirmarContrasena("");
        
        // Redirigir después de un momento
        setTimeout(() => {
          navigate("/inicio");
        }, 2000);
      } else {
        setError(result.message || "Error al actualizar el perfil");
      }
    } catch (err) {
      console.error("Error actualizando perfil:", err);
      setError(err.message || "Error al actualizar el perfil");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="perfil-container">
        <MainNavbar />
        <div className="perfil-content content-with-navbar">
          <h1>Editar Perfil</h1>
          <div className="loading">Cargando datos del usuario...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="perfil-container">
      <MainNavbar />
      
      <div className="perfil-content content-with-navbar">
        <h1>Editar Perfil</h1>

        {error && <div className="error-message">{error}</div>}

      <form className="perfil-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre completo *</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ingresa tu nombre completo"
            required
          />
        </div>

        <div className="form-group">
          <label>Número de teléfono *</label>
          <input
            type="tel"
            value={telefono}
            onChange={(e) => {
              // Solo permitir números
              const numericValue = e.target.value.replace(/[^0-9]/g, '');
              setTelefono(numericValue);
            }}
            placeholder="Ej: 3001234567"
            required
          />
        </div>

        <div className="form-group">
          <label>Correo electrónico:</label>
          <input
            type="email"
            value={correo}
            disabled
            className="disabled-input"
          />
          <small className="form-help">El correo no se puede modificar</small>
        </div>

        <div className="form-group">
          <label>Rol:</label>
          <input
            type="text"
            value={rol}
            disabled
            className="disabled-input"
          />
          <small className="form-help">El rol no se puede modificar</small>
        </div>

        <div className="form-divider">
          <h3>Cambiar Contraseña (Opcional)</h3>
        </div>

        <div className="form-group">
          <label>Nueva contraseña:</label>
          <input
            type="password"
            value={nuevaContrasena}
            onChange={(e) => setNuevaContrasena(e.target.value)}
            placeholder="Mínimo 8 caracteres, sin espacios"
            minLength={8}
          />
          <small className="form-help">Dejar vacío si no deseas cambiar la contraseña. Mínimo 8 caracteres, sin espacios.</small>
        </div>

        <div className="form-group">
          <label>Confirmar nueva contraseña:</label>
          <input
            type="password"
            value={confirmarContrasena}
            onChange={(e) => setConfirmarContrasena(e.target.value)}
            placeholder="Repite la nueva contraseña"
            minLength={8}
          />
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-cancelar"
            onClick={() => navigate("/inicio")}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn-guardar"
            disabled={saving}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>

        {mensaje && <p className="mensaje-exito">{mensaje}</p>}
      </form>
      </div>
    </div>
  );
};
export default EditarPerfil;