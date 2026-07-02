import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { username, rol } = useAuth();

  return (
    <div>
      <Navbar />

      <main className="contenedor">
        <h1>Panel principal</h1>

        <div className="card">
          <h2>Bienvenido, {username}</h2>
          <p>
            Estás trabajando como <strong>{rol}</strong> dentro del sistema.
          </p>

          {rol === "USER" && (
            <p>
              Puedes revisar proyectos, tareas y equipos asignados sin modificar
              la información.
            </p>
          )}

          {rol === "ADMIN" && (
            <p>
              Puedes registrar proyectos, crear tareas, actualizar información y
              controlar el flujo del equipo.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
