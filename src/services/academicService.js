// src/services/academicService.js
import api from "./authService";

// Obtener todos los programas académicos
export const getAllPrograms = async () => {
  try {
    const response = await api.get("/academic/programs");
    return response.data;
  } catch (error) {
    console.error("Error al obtener programas académicos:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener todas las facultades
export const getAllFaculties = async () => {
  try {
    const response = await api.get("/academic/faculties");
    return response.data;
  } catch (error) {
    console.error("Error al obtener facultades:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

