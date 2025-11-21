import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getStoredUser, logoutUser } from "../services/authService";
import { getUnreadCount, getNotifications, markAsRead, markAllAsRead } from "../services/notificationService";
import "./MainNavbar.css";

const MainNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();

  // Estados para notificaciones
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // Verificar si el usuario es secretario o administrador
  const canReceiveNotifications = () => {
    return user && (user.rol_id === 3 || user.rol_id === 4 || user.rol === 'secretario' || user.rol === 'administrador');
  };

  // Cargar contador de notificaciones no leídas
  const loadUnreadCount = async () => {
    if (!canReceiveNotifications()) {
      console.log('⚠️ Usuario no puede recibir notificaciones');
      return;
    }
    
    try {
      console.log('🔄 Cargando contador de notificaciones...');
      const result = await getUnreadCount();
      console.log('📦 Resultado del contador:', result);
      if (result.success) {
        const count = result.data?.unreadCount || 0;
        console.log('🔔 Contador de notificaciones no leídas:', count);
        setUnreadCount(count);
      } else {
        console.error('❌ Error en respuesta del contador:', result);
      }
    } catch (error) {
      console.error('❌ Error cargando contador de notificaciones:', error);
      console.error('Detalles:', error.response?.data || error.message);
    }
  };

  // Cargar notificaciones
  const loadNotifications = async () => {
    if (!canReceiveNotifications()) return;
    
    try {
      setLoadingNotifications(true);
      console.log('🔄 Cargando notificaciones...');
      // Cargar todas las notificaciones para mostrar en el dropdown
      const allResult = await getNotifications(true); // true = mostrar todas
      console.log('📦 Resultado de notificaciones (todas):', allResult);
      if (allResult.success) {
        const allNotifications = allResult.data.notifications || [];
        // MySQL devuelve booleans como 0/1, convertir a boolean
        const normalizedNotifications = allNotifications.map(n => ({
          ...n,
          leida: n.leida === 1 || n.leida === true
        }));
        const unreadNotifications = normalizedNotifications.filter(n => !n.leida);
        console.log('📋 Notificaciones cargadas:', normalizedNotifications.length, 'No leídas:', unreadNotifications.length);
        setNotifications(normalizedNotifications);
        // Actualizar también el contador
        setUnreadCount(unreadNotifications.length);
      }
    } catch (error) {
      console.error('❌ Error cargando notificaciones:', error);
      console.error('Detalles:', error.response?.data || error.message);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Marcar notificación como leída
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId);
      // Actualizar el estado local
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, leida: true } : notif
        )
      );
      // Actualizar contador
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marcando notificación como leída:', error);
    }
  };

  // Marcar todas como leídas
  const handleMarkAllAsRead = async () => {
    try {
      console.log('📝 Marcando todas las notificaciones como leídas');
      await markAllAsRead();
      setNotifications(prev => prev.map(notif => ({ ...notif, leida: true })));
      setUnreadCount(0);
      // Recargar contador para asegurar sincronización
      await loadUnreadCount();
    } catch (error) {
      console.error('❌ Error marcando todas las notificaciones como leídas:', error);
      console.error('Detalles:', error.response?.data || error.message);
    }
  };

  // Función para refrescar notificaciones (expuesta globalmente)
  const refreshNotifications = async () => {
    if (!canReceiveNotifications()) {
      console.log('⚠️ Usuario no puede recibir notificaciones, no se refrescarán');
      return;
    }
    console.log('🔄 Refrescando notificaciones...');
    await loadUnreadCount();
    if (showNotifications) {
      await loadNotifications();
    }
  };

  // Exponer la función globalmente para que otros componentes puedan usarla
  useEffect(() => {
    window.refreshNotifications = refreshNotifications;
    return () => {
      delete window.refreshNotifications;
    };
  }, [showNotifications]);

  // Cargar datos al montar el componente
  useEffect(() => {
    if (canReceiveNotifications()) {
      loadUnreadCount();
      // Cargar notificaciones cada 10 segundos para actualización más frecuente
      const interval = setInterval(() => {
        loadUnreadCount();
        // Si el dropdown está abierto, también refrescar las notificaciones
        if (showNotifications) {
          loadNotifications();
        }
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [showNotifications]);

  // Cargar notificaciones cuando se abre el dropdown
  useEffect(() => {
    if (showNotifications) {
      loadNotifications();
    }
  }, [showNotifications]);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showNotifications && !event.target.closest('.notification-container')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const handleLogout = () => {
    logoutUser();
  };

  // Función para determinar si un botón está activo
  const isActive = (path) => {
    // Verificar rutas exactas
    if (location.pathname === path) return true;
    
    // Verificar rutas de organizaciones (detalles, editar, crear)
    if (path === '/organizations' && location.pathname.startsWith('/organizations')) {
      return true;
    }
    
    // Verificar rutas de eventos (detalles, editar, crear, mis eventos)
    if (path === '/events' && (
      location.pathname.startsWith('/events') && 
      !location.pathname.startsWith('/events/my-events')
    )) {
      return true;
    }
    
    // Verificar rutas de mis eventos
    if (path === '/events/my-events' && location.pathname.startsWith('/events/my-events')) {
      return true;
    }
    
    return false;
  };

  // Función para determinar si estamos en una página de perfil
  const isProfilePage = () => {
    return location.pathname === '/EditarPerfil';
  };

  return (
    <nav className="main-navbar">
      <div className="navbar-container">
        {/* Lado izquierdo - Navegación principal */}
        <div className="nav-left">
          <button 
            className={`nav-btn ${isActive('/inicio') ? 'active' : ''}`} 
            onClick={() => navigate("/inicio")}
          >
            Inicio
          </button>
          <button 
            className={`nav-btn ${isActive('/organizations') ? 'active' : ''}`} 
            onClick={() => navigate("/organizations")}
          >
            Organizaciones
          </button>
          <button 
            className={`nav-btn ${isActive('/events') ? 'active' : ''}`} 
            onClick={() => navigate("/events")}
          >
            Eventos
          </button>
          <button 
            className={`nav-btn ${isActive('/events/my-events') ? 'active' : ''}`} 
            onClick={() => navigate("/events/my-events")}
          >
            Mis Eventos
          </button>
        </div>

        {/* Lado derecho - Información del usuario */}
        <div className="nav-right">
          <span className="user-info">
            Hola, {user?.nombre} ({user?.rol})
          </span>
          
          {/* Notificaciones - Solo para secretarios y administradores */}
          {canReceiveNotifications() && (
            <div className="notification-container">
              <img
                src="/campana.png"
                alt="Notificaciones"
                className="icon notification-icon"
                onClick={() => setShowNotifications(!showNotifications)}
              />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
              
              {/* Dropdown de notificaciones */}
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h3>Notificaciones</h3>
                    {unreadCount > 0 && (
                      <button 
                        className="mark-all-read-btn"
                        onClick={handleMarkAllAsRead}
                      >
                        Marcar todas como leídas
                      </button>
                    )}
                  </div>
                  
                  <div className="notification-list">
                    {loadingNotifications ? (
                      <div className="loading">Cargando notificaciones...</div>
                    ) : notifications.filter(n => !n.leida).length === 0 ? (
                      <div className="no-notifications">No hay notificaciones nuevas</div>
                    ) : (
                      notifications.filter(n => !n.leida).map((notification) => (
                        <div 
                          key={notification.id}
                          className={`notification-item ${!notification.leida ? 'unread' : ''}`}
                          onClick={() => !notification.leida && handleMarkAsRead(notification.id)}
                        >
                          <div className="notification-title">{notification.titulo}</div>
                          <div className="notification-message">{notification.mensaje}</div>
                          <div className="notification-date">
                            {new Date(notification.fecha_envio).toLocaleString('es-ES')}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <img
            src="/perfil.png"
            alt="Perfil"
            className={`profile-img ${isProfilePage() ? 'active' : ''}`}
            onClick={() => navigate("/EditarPerfil")}
          />
          <button className="logout-btn" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </div>
    </nav>
  );
};

export default MainNavbar;
