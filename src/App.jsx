import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Dashboard from "./pages/Dashboard";
import VerProyectos from "./pages/VerProyectos";
import RegistrarProyecto from "./pages/RegistrarProyecto";
import CrearTarea from "./pages/CrearTarea";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada";

import "./styles/App.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/proyectos" element={<VerProyectos />} />
          </Route>

          <Route element={<ProtectedRoute rolesPermitidos={["ADMIN"]} />}>
            <Route path="/registrar-proyecto" element={<RegistrarProyecto />} />
            <Route path="/crear-tarea" element={<CrearTarea />} />
          </Route>

          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;