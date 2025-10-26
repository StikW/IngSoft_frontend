import api from './authService';

// Obtener notificaciones del usuario autenticado
export const getNotifications = async () => {
  try {
    const response = await api.get('/notifications');
    return response.data;
  } catch (error) {
    console.error("Error al obtener notificaciones:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener contador de notificaciones no leídas
export const getUnreadCount = async () => {
  try {
    const response = await api.get('/notifications/unread-count');
    return response.data;
  } catch (error) {
    console.error("Error al obtener contador de notificaciones:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Marcar notificación como leída
export const markAsRead = async (notificationId) => {
  try {
    const response = await api.put(`/notifications/${notificationId}/read`);
    return response.data;
  } catch (error) {
    console.error("Error al marcar notificación como leída:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Marcar todas las notificaciones como leídas
export const markAllAsRead = async () => {
  try {
    const response = await api.put('/notifications/mark-all-read');
    return response.data;
  } catch (error) {
    console.error("Error al marcar todas las notificaciones como leídas:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};
