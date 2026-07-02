import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { token, rol, username, logout } = useAuth();
    const navigate = useNavigate();

    const cerrarSesion = async () => {
        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
        } catch (error) {
            console.log("Error al cerrar sesión en backend", error);
        } finally {
            logout();
            navigate("/login");
        }
    };

    return (
        <nav className="navbar">
            <div className="navbar-logo">
                Gestión de Proyectos
            </div>

            <div className="navbar-links">
                <Link to="/dashboard">Inicio</Link>

                {rol === "USER" && (
                    <Link to="/proyectos">Ver Proyectos</Link>
                )}

                {rol === "ADMIN" && (
                    <>
                        <Link to="/proyectos">Gestionar Proyectos</Link>
                        <Link to="/crear-tarea">Crear Tareas</Link>
                    </>
                )}
            </div>

            <div className="navbar-user">
                <span>{username}</span>
                <span className="rol-badge">{rol}</span>
                <button onClick={cerrarSesion}>Cerrar sesión</button>
            </div>
        </nav>
    );
}

export default Navbar;