import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();

    const iniciarSesion = async (e) => {
        e.preventDefault();
        setError("");
        setCargando(true);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const contentType = response.headers.get("content-type");

            let data;
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                if (typeof data === "string") {
                    setError(data);
                } else if (data.error) {
                    setError(data.error);
                } else {
                    setError("No se pudo iniciar sesión");
                }
                return;
            }

            login(data.token, data.rol, data.username);

            navigate("/dashboard");

        } catch (error) {
            setError("No se pudo conectar con el servidor");
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-container">
            <form className="login-card" onSubmit={iniciarSesion}>
                <h2>Iniciar sesión</h2>
                <p>Accede al sistema de gestión de proyectos.</p>

                {error && (
                    <div className="alerta-error">
                        {error}
                    </div>
                )}

                <label>Usuario</label>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingrese su usuario"
                    required
                />

                <label>Contraseña</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingrese su contraseña"
                    required
                />

                <button type="submit" disabled={cargando}>
                    {cargando ? "Ingresando..." : "Ingresar"}
                </button>
            </form>
        </div>
    );
}

export default Login;