import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [credenciales, setCredenciales] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setCredenciales({
      ...credenciales,
      [name]: value,
    });
  };

  const iniciarSesion = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credenciales),
      });

      if (!respuesta.ok) {
        setError("Usuario o contraseña incorrectos");
        setCargando(false);
        return;
      }

      const data = await respuesta.json();

      login(data.token, data.rol, data.username);

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      setError("No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-container">
      <section className="login-card">
        <h1>Iniciar sesión</h1>
        <p>Accede al sistema de gestión de proyectos.</p>

        <form onSubmit={iniciarSesion}>
          <div className="form-group">
            <label>Usuario</label>
            <input
              type="text"
              name="username"
              value={credenciales.username}
              onChange={manejarCambio}
              placeholder="Ingrese su usuario"
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              name="password"
              value={credenciales.password}
              onChange={manejarCambio}
              placeholder="Ingrese su contraseña"
              required
            />
          </div>

          {error && <p className="mensaje-error">{error}</p>}

          <button type="submit" disabled={cargando}>
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Login;