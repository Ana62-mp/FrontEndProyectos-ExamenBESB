import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { username, rol } = useAuth();

    return (
        <div>
            <Navbar />

            <main className="contenedor">
                <h1>Panel principal</h1>
                <p>
                    Organiza proyectos, tareas y equipos desde un tablero visual
                    diseñado para trabajar rápido y con claridad.
                </p>

                <section className="dashboard-grid">
                    <div className="card dashboard-panel">
                        <h2>Bienvenido, {username}</h2>
                        <p>
                            Tu rol actual es: <strong>{rol}</strong>
                        </p>

                        {rol === "USER" && (
                            <p>
                                Puedes consultar la información de los proyectos registrados,
                                revisar tareas asociadas y ver el equipo de trabajo.
                            </p>
                        )}

                        {rol === "ADMIN" && (
                            <p>
                                Puedes gestionar proyectos, editar información, eliminar registros
                                y crear tareas para los empleados asignados.
                            </p>
                        )}

                        <div className="dashboard-stats">
                            <div className="dashboard-stat">
                                <span>Acceso</span>
                                <b>{rol}</b>
                            </div>

                            <div className="dashboard-stat">
                                <span>Módulo</span>
                                <b>Proyectos</b>
                            </div>

                            <div className="dashboard-stat">
                                <span>Estado</span>
                                <b>Activo</b>
                            </div>
                        </div>
                    </div>

                    <div className="dashboard-actions">
                        <Link className="dashboard-action" to="/proyectos">
                            <span>Ir al módulo</span>
                            <b>{rol === "ADMIN" ? "Gestionar proyectos" : "Ver proyectos"}</b>
                        </Link>

                        {rol === "ADMIN" && (
                            <Link className="dashboard-action" to="/crear-tarea">
                                <span>Nuevo registro</span>
                                <b>Crear tarea</b>
                            </Link>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Dashboard;