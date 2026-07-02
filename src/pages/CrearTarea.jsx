import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";

function CrearTarea() {
    const { token } = useAuth();

    const [proyectos, setProyectos] = useState([]);
    const [empleados, setEmpleados] = useState([]);

    const [tarea, setTarea] = useState({
        descripcion: "",
        fechaLimite: "",
        costoEstimado: "",
        prioridad: "MEDIA",
        proyectoId: "",
        empleadosIds: []
    });

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const cargarDatos = async () => {
        setError("");

        try {
            const responseProyectos = await fetch(`${API_BASE_URL}/proyectos`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const responseEmpleados = await fetch(`${API_BASE_URL}/empleados`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!responseProyectos.ok || !responseEmpleados.ok) {
                setError("No se pudieron cargar los proyectos o empleados.");
                return;
            }

            const dataProyectos = await responseProyectos.json();
            const dataEmpleados = await responseEmpleados.json();

            setProyectos(dataProyectos);
            setEmpleados(dataEmpleados);

        } catch (error) {
            setError("No se pudo conectar con el servidor.");
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleChange = (e) => {
        setTarea({
            ...tarea,
            [e.target.name]: e.target.value
        });
    };

    const handleEmpleadoChange = (e) => {
        const idEmpleado = e.target.value;

        if (e.target.checked) {
            setTarea({
                ...tarea,
                empleadosIds: [...tarea.empleadosIds, idEmpleado]
            });
        } else {
            setTarea({
                ...tarea,
                empleadosIds: tarea.empleadosIds.filter((id) => id !== idEmpleado)
            });
        }
    };

    const guardarTarea = async (e) => {
        e.preventDefault();
        setMensaje("");
        setError("");
        setCargando(true);

        const tareaEnviar = {
            descripcion: tarea.descripcion,
            fechaLimite: tarea.fechaLimite,
            costoEstimado: Number(tarea.costoEstimado),
            prioridad: tarea.prioridad,
            proyecto: {
                id: Number(tarea.proyectoId)
            },
            empleados: tarea.empleadosIds.map((id) => ({
                id: Number(id)
            }))
        };

        try {
            const response = await fetch(`${API_BASE_URL}/tareas`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(tareaEnviar)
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
                    setError("Acceso denegado. Solo un usuario ADMIN puede crear tareas.");
                } else if (typeof data === "string") {
                    setError(data);
                } else if (data.error) {
                    setError(data.error);
                } else {
                    setError("No se pudo registrar la tarea.");
                }
                return;
            }

            setMensaje("Tarea registrada correctamente.");

            setTarea({
                descripcion: "",
                fechaLimite: "",
                costoEstimado: "",
                prioridad: "MEDIA",
                proyectoId: "",
                empleadosIds: []
            });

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
                <h1>Crear tarea</h1>
                <p>Registra una nueva tarea asignada a un proyecto y a empleados.</p>

                <section className="card">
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

                    <form onSubmit={guardarTarea} className="formulario">
                        <label>Descripción</label>
                        <textarea
                            name="descripcion"
                            value={tarea.descripcion}
                            onChange={handleChange}
                            placeholder="Ejemplo: Diseñar interfaz principal"
                            required
                        />

                        <label>Fecha límite</label>
                        <input
                            type="date"
                            name="fechaLimite"
                            value={tarea.fechaLimite}
                            onChange={handleChange}
                            required
                        />

                        <label>Costo estimado</label>
                        <input
                            type="number"
                            step="0.01"
                            name="costoEstimado"
                            value={tarea.costoEstimado}
                            onChange={handleChange}
                            placeholder="Ejemplo: 250.50"
                            required
                        />

                        <label>Prioridad</label>
                        <select
                            name="prioridad"
                            value={tarea.prioridad}
                            onChange={handleChange}
                            required
                        >
                            <option value="ALTA">ALTA</option>
                            <option value="MEDIA">MEDIA</option>
                            <option value="BAJA">BAJA</option>
                        </select>

                        <label>Proyecto</label>
                        <select
                            name="proyectoId"
                            value={tarea.proyectoId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Seleccione un proyecto</option>
                            {proyectos.map((proyecto) => (
                                <option key={proyecto.id} value={proyecto.id}>
                                    {proyecto.nombre}
                                </option>
                            ))}
                        </select>

                        <label>Empleados asignados</label>
                        <div className="checkbox-lista">
                            {empleados.length === 0 && (
                                <p>No hay empleados registrados.</p>
                            )}

                            {empleados.map((empleado) => (
                                <label key={empleado.id} className="checkbox-item">
                                    <input
                                        type="checkbox"
                                        value={empleado.id}
                                        checked={tarea.empleadosIds.includes(String(empleado.id))}
                                        onChange={handleEmpleadoChange}
                                    />
                                    {empleado.nombre} - {empleado.cargo}
                                </label>
                            ))}
                        </div>

                        <button type="submit" disabled={cargando}>
                            {cargando ? "Guardando..." : "Guardar tarea"}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default CrearTarea;