import { useEffect } from 'react';
import { useLocation } from 'react-router';
import AOS from 'aos';
import 'aos/dist/aos.css';

/**
 * Inicializa AOS UNA sola vez para toda la aplicación (antes cada página
 * lo hacía por su cuenta, y páginas como About/Servicios/Contacto/Dashboard
 * nunca lo inicializaban, por lo que el Footer -que es global- se quedaba
 * invisible en esas rutas).
 *
 * Además, como esta es una SPA (React Router sin recarga de página), AOS
 * no sabe cuándo cambia el contenido ni su altura real. Por eso, en cada
 * cambio de ruta y cuando terminan de cargar imágenes/video, se llama a
 * AOS.refresh() para recalcular las posiciones y evitar que las animaciones
 * se queden "trabadas" sin aparecer.
 */
const AOSManager = () => {
    const location = useLocation();

    useEffect(() => {
        AOS.init({
            duration: 900,
            once: true,
            easing: 'ease-out-cubic',
            offset: 80,
            // Evita que un cálculo de altura temprano (antes de que carguen
            // imágenes/video) deje animaciones nunca disparadas.
            disableMutationObserver: false,
        });

        const refresh = () => AOS.refresh();
        window.addEventListener('load', refresh);
        return () => window.removeEventListener('load', refresh);
    }, []);

    // Recalcula posiciones cada vez que cambia de página.
    useEffect(() => {
        const timeout = setTimeout(() => {
            AOS.refreshHard();
        }, 120);
        return () => clearTimeout(timeout);
    }, [location.pathname]);

    return null;
};

export default AOSManager;
