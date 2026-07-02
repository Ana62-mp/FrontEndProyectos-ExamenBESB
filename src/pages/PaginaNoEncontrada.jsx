import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function PaginaNoEncontrada() {
    const { token } = useAuth();

    return (
        <div className="pagina-no-encontrada">
            <div className="card no-encontrada-card">
                <h1>404</h1>
                <h2>Página no encontrada</h2>
                <p>La ruta que intentaste abrir no existe dentro del sistema.</p>

                {token ? (
                    <Link className="boton-link" to="/dashboard">
                        Volver al dashboard
                    </Link>
                ) : (
                    <Link className="boton-link" to="/login">
                        Volver al login
                    </Link>
                )}
            </div>
        </div>
    );
}

export default PaginaNoEncontrada;