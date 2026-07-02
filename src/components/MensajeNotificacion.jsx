import { useEffect } from "react";
import "../styles/MensajeNotificacion.css";

function MensajeNotificacion({ mensaje, tipo = "info", onClose }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`mensaje-notificacion ${tipo}`}>
            <span>{mensaje}</span>
        </div>
    );
}

export default MensajeNotificacion;