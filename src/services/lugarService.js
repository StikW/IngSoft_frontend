// src/services/lugarService.js
import api from "./authService";

// Obtener todos los lugares
export const getAllLugares = async () => {
  try {
    const response = await api.get("/lugares");
    return response.data;
  } catch (error) {
    console.error("Error al obtener lugares:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener lugar por ID
export const getLugarById = async (id) => {
  try {
    const response = await api.get(`/lugares/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener lugar:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

