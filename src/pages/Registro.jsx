import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";

function Registro() {
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState({
        username: "",
        password: "",
        rol: "USER"
    });

    const [confirmarPassword, setConfirmarPassword] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const handleChange = (e) => {
        setUsuario({
            ...usuario,
            [e.target.name]: e.target.value
        });
    };

    const registrarUsuario = async (e) => {
        e.preventDefault();
        setMensaje("");
        setError("");

        if (usuario.password !== confirmarPassword) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setCargando(true);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/registrar`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(usuario)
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
                    setError("No se pudo registrar el usuario.");
                }
                return;
            }

            setMensaje("Usuario registrado correctamente. Ahora puedes iniciar sesión.");

            setUsuario({
                username: "",
                password: "",
                rol: "USER"
            });

            setConfirmarPassword("");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            setError("No se pudo conectar con el servidor.");
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-container">
            <form className="login-card" onSubmit={registrarUsuario}>
                <h2>Registro de usuario</h2>
                <p>Crea una cuenta para acceder al sistema.</p>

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

                <label>Usuario</label>
                <input
                    type="text"
                    name="username"
                    value={usuario.username}
                    onChange={handleChange}
                    placeholder="Ingrese un username"
                    required
                />

                <label>Contraseña</label>
                <input
                    type="password"
                    name="password"
                    value={usuario.password}
                    onChange={handleChange}
                    placeholder="Ingrese una contraseña"
                    required
                />

                <label>Confirmar contraseña</label>
                <input
                    type="password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    placeholder="Repita la contraseña"
                    required
                />

                <label>Rol</label>
                <select
                    name="rol"
                    value={usuario.rol}
                    onChange={handleChange}
                    required
                >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                </select>

                <button type="submit" disabled={cargando}>
                    {cargando ? "Registrando..." : "Registrarse"}
                </button>

                <p className="texto-centro">
                    ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                </p>
            </form>
        </div>
    );
}

export default Registro;