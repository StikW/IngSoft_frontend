// src/services/eventService.js
import api from "./authService";

// HU1.1 - Registro de evento
export const createEvent = async (eventData) => {
  try {
    const response = await api.post("/events", eventData);
    return response.data;
  } catch (error) {
    console.error("Error al crear evento:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU1.2 - Edición de evento antes de validación
export const updateEvent = async (id, eventData) => {
  try {
    const response = await api.put(`/events/${id}`, eventData);
    return response.data;
  } catch (error) {
    console.error("Error al actualizar evento:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU1.5 - Envío de evento a validación/aprobación
export const submitEventForValidation = async (id) => {
  try {
    const response = await api.post(`/events/${id}/submit-validation`);
    return response.data;
  } catch (error) {
    console.error("Error al enviar evento a validación:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU4.1 - Aprobar evento
export const approveEvent = async (id) => {
  try {
    const response = await api.post(`/events/${id}/approve`);
    return response.data;
  } catch (error) {
    console.error("Error al aprobar evento:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU4.1 - Rechazar evento
export const rejectEvent = async (id, justificacion) => {
  try {
    const response = await api.post(`/events/${id}/reject`, { justificacion });
    return response.data;
  } catch (error) {
    console.error("Error al rechazar evento:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener evento por ID
export const getEventById = async (id) => {
  try {
    const response = await api.get(`/events/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener evento:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener eventos por estado (sin paginación)
export const getEventsByStatus = async (estado = null) => {
  try {
    const params = {};
    if (estado) params.estado = estado;
    
    const response = await api.get("/events", { params });
    return response.data;
  } catch (error) {
    console.error("Error al obtener eventos:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU1.4 - Obtener eventos del usuario organizador (Mis eventos) sin paginación
export const getMyEvents = async (filters = {}) => {
  try {
    const params = { ...filters };
    const response = await api.get("/events/my-events", { params });
    return response.data;
  } catch (error) {
    console.error("Error al obtener eventos del usuario:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener todas las unidades académicas
export const getAllAcademicUnits = async () => {
  try {
    console.log("📤 Llamando a GET /events/academic-units");
    const response = await api.get("/events/academic-units");
    console.log("📥 Respuesta de unidades académicas:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener unidades académicas:", error);
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener usuarios por rol (para seleccionar responsables)
export const getUsersByRole = async (rolId) => {
  try {
    const response = await api.get("/events/users-by-role", { params: { rol_id: rolId } });
    return response.data;
  } catch (error) {
    console.error("Error al obtener usuarios por rol:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU1.3 - Eliminar evento
export const deleteEvent = async (id) => {
  try {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al eliminar evento:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};