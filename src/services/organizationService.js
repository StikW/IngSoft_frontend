// src/services/organizationService.js
import api from "./authService";

// HU2.1 - Registro de organización externa
export const createOrganization = async (organizationData) => {
  try {
    const response = await api.post("/organizations", organizationData);
    return response.data;
  } catch (error) {
    console.error("Error al crear organización:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU2.2 - Búsqueda de organización externa
export const searchOrganizations = async (searchTerm) => {
  try {
    const response = await api.get("/organizations/search", { 
      params: { search: searchTerm } 
    });
    return response.data;
  } catch (error) {
    console.error("Error al buscar organizaciones:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU2.3 - Visualización de datos de organización externa
export const getOrganizationById = async (id) => {
  try {
    const response = await api.get(`/organizations/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener organización:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU2.4 - Edición de organización externa
export const updateOrganization = async (id, organizationData) => {
  try {
    const response = await api.put(`/organizations/${id}`, organizationData);
    return response.data;
  } catch (error) {
    console.error("Error al actualizar organización:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// Obtener todas las organizaciones (sin paginación)
export const getAllOrganizations = async () => {
  try {
    console.log("📤 Llamando a GET /organizations");
    const response = await api.get("/organizations");
    console.log("📥 Respuesta de organizaciones:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener organizaciones:", error);
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};

// HU2.5 - Eliminación de organización externa
export const deleteOrganization = async (id) => {
  try {
    const response = await api.delete(`/organizations/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al eliminar organización:", error);
    throw error.response?.data || { message: "Error al conectar con el servidor" };
  }
};