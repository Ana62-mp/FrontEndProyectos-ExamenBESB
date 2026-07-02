import { useState } from "react";
import Navbar from "../components/Navbar";
import TablaProyectos from "../components/TablaProyectos";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";

function VerProyectos() {
    const { token, rol } = useAuth();

    const [proyecto, setProyecto] = useState({
        nombre: "",
        descripcion: "",
        fechaInicio: ""
    });

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);
    const [recargarTabla, setRecargarTabla] = useState(false);

    const handleChange = (e) => {
        setProyecto({
            ...proyecto,
            [e.target.name]: e.target.value
        });
    };

    const guardarProyecto = async (e) => {
        e.preventDefault();
        setMensaje("");
        setError("");
        setCargando(true);

        try {
            const response = await fetch(`${API_BASE_URL}/proyectos`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(proyecto)
            });

            const contentType = response.headers.get("content-type");

            let data;
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                if (response.status === 403) {
                    setError("Acceso denegado. Solo un usuario ADMIN puede registrar proyectos.");
                } else if (typeof data === "string") {
                    setError(data);
                } else if (data.error) {
                    setError(data.error);
                } else {
                    setError("No se pudo registrar el proyecto.");
                }
                return;
            }

            setMensaje("Proyecto registrado correctamente.");

            setProyecto({
                nombre: "",
                descripcion: "",
                fechaInicio: ""
            });

            setRecargarTabla(!recargarTabla);

        } catch (error) {
            setError("No se pudo conectar con el servidor.");
        } finally {
            setCargando(false);
        }
    };

    return (
        <div>
            <Navbar />

            <main className="contenedor">
                <h1>Gestión de proyectos</h1>
                <p>Consulta los proyectos registrados en el sistema.</p>

                {rol === "ADMIN" && (
                    <section className="card">
                        <h2>Registrar nuevo proyecto</h2>

                        {mensaje && (
                            <div className="alerta-exito">
                                {mensaje}
                            </div>
                        )}

                        {error && (
                            <div className="alerta-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={guardarProyecto} className="formulario">
                            <label>Nombre del proyecto</label>
                            <input
                                type="text"
                                name="nombre"
                                value={proyecto.nombre}
                                onChange={handleChange}
                                placeholder="Ejemplo: Sistema web educativo"
                                required
                            />

                            <label>Descripción</label>
                            <textarea
                                name="descripcion"
                                value={proyecto.descripcion}
                                onChange={handleChange}
                                placeholder="Describe brevemente el proyecto"
                            />

                            <label>Fecha de inicio</label>
                            <input
                                type="date"
                                name="fechaInicio"
                                value={proyecto.fechaInicio}
                                onChange={handleChange}
                                required
                            />

                            <button type="submit" disabled={cargando}>
                                {cargando ? "Guardando..." : "Guardar proyecto"}
                            </button>
                        </form>
                    </section>
                )}

                <TablaProyectos recargar={recargarTabla} />
            </main>
        </div>
    );
}

export default VerProyectos;