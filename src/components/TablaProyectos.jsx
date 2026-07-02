import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";
import MensajeNotificacion from "./MensajeNotificacion";

function TablaProyectos({ recargar }) {
  const { token, rol } = useAuth();

  const [proyectos, setProyectos] = useState([]);
  const [tareas, setTareas] = useState([]);

  const [cargando, setCargando] = useState(true);

  const [toast, setToast] = useState({
    mensaje: "",
    tipo: "info",
  });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tipoModal, setTipoModal] = useState("");
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState(null);

  const [modoEditar, setModoEditar] = useState(false);
  const [proyectoEditar, setProyectoEditar] = useState({
    id: "",
    nombre: "",
    descripcion: "",
    fechaInicio: "",
  });

  const mostrarToast = (mensaje, tipo = "info") => {
    setToast({
      mensaje,
      tipo,
    });
  };

  const cargarDatos = async () => {
    setCargando(true);

    try {
      const responseProyectos = await fetch(`${API_BASE_URL}/proyectos`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const responseTareas = await fetch(`${API_BASE_URL}/tareas`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!responseProyectos.ok || !responseTareas.ok) {
        mostrarToast("No se pudieron cargar los proyectos o tareas.", "error");
        return;
      }

      const dataProyectos = await responseProyectos.json();
      const dataTareas = await responseTareas.json();

      setProyectos(dataProyectos);
      setTareas(dataTareas);
    } catch (error) {
      mostrarToast("No se pudo conectar con el servidor.", "error");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [recargar]);

  const obtenerTareasProyecto = (proyectoId) => {
    return tareas.filter((tarea) => tarea.proyecto?.id === proyectoId);
  };

  const obtenerEquipoProyecto = (proyectoId) => {
    const tareasProyecto = obtenerTareasProyecto(proyectoId);
    const empleadosUnicos = [];

    tareasProyecto.forEach((tarea) => {
      tarea.empleados?.forEach((empleado) => {
        const existe = empleadosUnicos.some((e) => e.id === empleado.id);

        if (!existe) {
          empleadosUnicos.push(empleado);
        }
      });
    });

    return empleadosUnicos;
  };

  const abrirModalDetalle = (tipo, proyecto) => {
    setTipoModal(tipo);
    setProyectoSeleccionado(proyecto);
    setModalAbierto(true);
    setModoEditar(false);
  };

  const abrirModalEditar = (proyecto) => {
    setProyectoEditar({
      id: proyecto.id,
      nombre: proyecto.nombre,
      descripcion: proyecto.descripcion,
      fechaInicio: proyecto.fechaInicio,
    });

    setModoEditar(true);
    setModalAbierto(false);
  };

  const cerrarModales = () => {
    setModalAbierto(false);
    setModoEditar(false);
    setTipoModal("");
    setProyectoSeleccionado(null);
  };

  const handleChangeEditar = (e) => {
    setProyectoEditar({
      ...proyectoEditar,
      [e.target.name]: e.target.value,
    });
  };

  const actualizarProyecto = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${API_BASE_URL}/proyectos/${proyectoEditar.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nombre: proyectoEditar.nombre,
            descripcion: proyectoEditar.descripcion,
            fechaInicio: proyectoEditar.fechaInicio,
          }),
        },
      );

      const contentType = response.headers.get("content-type");

      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        if (response.status === 403) {
          mostrarToast(
            "Acceso denegado. Solo ADMIN puede actualizar proyectos.",
            "error",
          );
        } else if (typeof data === "string") {
          mostrarToast(data, "error");
        } else if (data.error) {
          mostrarToast(data.error, "error");
        } else {
          mostrarToast("No se pudo actualizar el proyecto.", "error");
        }

        return;
      }

      mostrarToast("Proyecto actualizado correctamente.", "exito");
      cerrarModales();
      cargarDatos();
    } catch (error) {
      mostrarToast("No se pudo conectar con el servidor.", "error");
    }
  };

  const eliminarProyecto = async (id) => {
    const confirmar = window.confirm(
      "¿Seguro que deseas eliminar este proyecto?",
    );

    if (!confirmar) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/proyectos/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
          mostrarToast(
            "Acceso denegado. Solo ADMIN puede eliminar proyectos.",
            "error",
          );
        } else if (typeof data === "string") {
          mostrarToast(data, "error");
        } else if (data.error) {
          mostrarToast(data.error, "error");
        } else {
          mostrarToast("No se pudo eliminar el proyecto.", "error");
        }

        return;
      }

      mostrarToast("Proyecto eliminado correctamente.", "exito");
      cargarDatos();
    } catch (error) {
      mostrarToast("No se pudo conectar con el servidor.", "error");
    }
  };

  if (cargando) {
    return <p>Cargando información de proyectos...</p>;
  }

  return (
    <section className="card">
      {toast.mensaje && (
        <MensajeNotificacion
          mensaje={toast.mensaje}
          tipo={toast.tipo}
          onClose={() => setToast({ mensaje: "", tipo: "info" })}
        />
      )}

      <h2>Listado de proyectos</h2>

      {proyectos.length === 0 ? (
        <p>No existen proyectos registrados.</p>
      ) : (
        <div className="tabla-responsive">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Fecha inicio</th>
                <th>Tareas</th>
                <th>Equipo</th>
                {rol === "ADMIN" && <th>Acciones</th>}
              </tr>
            </thead>

            <tbody>
              {proyectos.map((proyecto) => {
                const totalTareas = obtenerTareasProyecto(proyecto.id).length;
                const totalEquipo = obtenerEquipoProyecto(proyecto.id).length;

                return (
                  <tr key={proyecto.id}>
                    <td>{proyecto.id}</td>
                    <td>{proyecto.nombre}</td>
                    <td>{proyecto.descripcion}</td>
                    <td>{proyecto.fechaInicio}</td>

                    <td>
                      <button
                        className="btn-tabla"
                        onClick={() => abrirModalDetalle("tareas", proyecto)}
                      >
                        Ver tareas ({totalTareas})
                      </button>
                    </td>

                    <td>
                      <button
                        className="btn-tabla"
                        onClick={() => abrirModalDetalle("equipo", proyecto)}
                      >
                        Ver equipo ({totalEquipo})
                      </button>
                    </td>

                    {rol === "ADMIN" && (
                      <td>
                        <div className="acciones-tabla">
                          <button
                            className="btn-editar"
                            onClick={() => abrirModalEditar(proyecto)}
                          >
                            Editar
                          </button>

                          <button
                            className="btn-eliminar"
                            onClick={() => eliminarProyecto(proyecto.id)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalAbierto && proyectoSeleccionado && (
        <div className="modal-fondo">
          <div className="modal-card">
            <button className="modal-cerrar" onClick={cerrarModales}>
              X
            </button>

            {tipoModal === "tareas" && (
              <>
                <h2>Tareas del proyecto</h2>
                <h3>{proyectoSeleccionado.nombre}</h3>

                {obtenerTareasProyecto(proyectoSeleccionado.id).length === 0 ? (
                  <p>Este proyecto todavía no tiene tareas registradas.</p>
                ) : (
                  <div className="lista-detalle">
                    {obtenerTareasProyecto(proyectoSeleccionado.id).map(
                      (tarea) => (
                        <div className="detalle-item" key={tarea.id}>
                          <h4>{tarea.descripcion}</h4>
                          <p>
                            <strong>Fecha límite:</strong> {tarea.fechaLimite}
                          </p>
                          <p>
                            <strong>Costo estimado:</strong> $
                            {tarea.costoEstimado}
                          </p>
                          <p>
                            <strong>Prioridad:</strong> {tarea.prioridad}
                          </p>
                          <p>
                            <strong>Empleados:</strong>{" "}
                            {tarea.empleados?.length > 0
                              ? tarea.empleados.map((e) => e.nombre).join(", ")
                              : "Sin empleados asignados"}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </>
            )}

            {tipoModal === "equipo" && (
              <>
                <h2>Equipo del proyecto</h2>
                <h3>{proyectoSeleccionado.nombre}</h3>

                {obtenerEquipoProyecto(proyectoSeleccionado.id).length === 0 ? (
                  <p>Este proyecto todavía no tiene empleados asignados.</p>
                ) : (
                  <div className="lista-detalle">
                    {obtenerEquipoProyecto(proyectoSeleccionado.id).map(
                      (empleado) => (
                        <div className="detalle-item" key={empleado.id}>
                          <h4>{empleado.nombre}</h4>
                          <p>
                            <strong>Cargo:</strong> {empleado.cargo}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {modoEditar && (
        <div className="modal-fondo">
          <div className="modal-card">
            <button className="modal-cerrar" onClick={cerrarModales}>
              X
            </button>

            <h2>Editar proyecto</h2>

            <form className="formulario" onSubmit={actualizarProyecto}>
              <label>Nombre</label>
              <input
                type="text"
                name="nombre"
                value={proyectoEditar.nombre}
                onChange={handleChangeEditar}
                required
              />

              <label>Descripción</label>
              <textarea
                name="descripcion"
                value={proyectoEditar.descripcion}
                onChange={handleChangeEditar}
              />

              <label>Fecha de inicio</label>
              <input
                type="date"
                name="fechaInicio"
                value={proyectoEditar.fechaInicio}
                onChange={handleChangeEditar}
                required
              />

              <button type="submit">Guardar cambios</button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default TablaProyectos;
