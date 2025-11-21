import api from './authService';

// Obtener notificaciones del usuario autenticado
export const getNotifications = async (showAll = false) => {
  try {
    console.log('📤 Llamando a GET /notifications, showAll:', showAll);
    const response = await api.get('/notifications', { params: { showAll: showAll ? 'true' : 'false' } });
    console.log('📥 Respuesta de notificaciones:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener notificaciones:", error);
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener contador de notificaciones no leídas
export const getUnreadCount = async () => {
  try {
    console.log('📤 Llamando a GET /notifications/unread-count');
    const response = await api.get('/notifications/unread-count');
    console.log('📥 Respuesta del contador:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener contador de notificaciones:", error);
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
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
