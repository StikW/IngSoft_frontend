import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Olvidar from "./pages/Olvidar";
import Inicio from "./pages/Inicio";
import EditarPerfil from "./pages/EditarPerfil";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/olvidar" element={<Olvidar />} />
      <Route path="/inicio" element={<Inicio />} />
      <Route path="/EditarPerfil" element={<EditarPerfil />} />
      
    </Routes>
  );
}