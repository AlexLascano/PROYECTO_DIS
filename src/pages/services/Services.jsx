import './Services.css';
import {
    FaHeadset,
    FaGamepad,
    FaQuoteLeft,
    FaQuestionCircle,
    FaStore,
    FaShoppingCart,
    FaBookOpen,
    FaFileInvoiceDollar,
    FaTags,
    FaUserCog,
    FaGoogle,
    FaSearch,
} from 'react-icons/fa';

const Services = () => {
    const serviciosList = [
        {
        id: 1,
        titulo: "Soporte Técnico 24/7",
        descripcion: "Resolución de incidencias de conexión, gestión de cuentas y optimización de rendimiento.",
        icono: <FaHeadset className="service-icon" />
        },
        {
        id: 2,
        titulo: "Recomendaciones",
        descripcion: "Motor de sugerencias basado en el análisis de tu biblioteca y métricas de uso.",
        icono: <FaGamepad className="service-icon" />
        },
        {
        id: 3,
        titulo: "Testimonios",
        descripcion: "«Gestión eficiente de biblioteca y emparejamiento rápido en partidas.» - Usuario Verificado",
        icono: <FaQuoteLeft className="service-icon" />
        },
        {
        id: 4,
        titulo: "Preguntas Frecuentes",
        descripcion: "Documentación sobre facturación, requisitos de hardware y compatibilidad de sistemas.",
        icono: <FaQuestionCircle className="service-icon" />
        },
        {
        id: 5,
        titulo: "Catálogo de Juegos",
        descripcion: "Explora el catálogo completo con filtros por plataforma, género y ofertas destacadas.",
        icono: <FaStore className="service-icon" />
        },
        {
        id: 6,
        titulo: "Carrito de Compras",
        descripcion: "Añade varios juegos a la vez y finaliza tu compra cuando estés listo, con confirmación incluida.",
        icono: <FaShoppingCart className="service-icon" />
        },
        {
        id: 7,
        titulo: "Biblioteca Personal",
        descripcion: "Todos los juegos que compras quedan organizados en tu perfil, listos para revisar cuando quieras.",
        icono: <FaBookOpen className="service-icon" />
        },
        {
        id: 8,
        titulo: "Facturación Automática",
        descripcion: "Recibe el comprobante en PDF de cada compra al instante, con el detalle de precios y descuentos.",
        icono: <FaFileInvoiceDollar className="service-icon" />
        },
        {
        id: 9,
        titulo: "Ofertas y Descuentos",
        descripcion: "Encuentra las mejores rebajas de la semana destacadas directamente en el catálogo.",
        icono: <FaTags className="service-icon" />
        },
        {
        id: 10,
        titulo: "Perfil Personalizable",
        descripcion: "Configura tu foto, tu gamertag y tu descripción para que la comunidad te reconozca.",
        icono: <FaUserCog className="service-icon" />
        },
        {
        id: 11,
        titulo: "Inicio de Sesión con Google",
        descripcion: "Entra o regístrate en segundos con tu cuenta de Google, sin necesidad de crear una contraseña nueva.",
        icono: <FaGoogle className="service-icon" />
        },
        {
        id: 12,
        titulo: "Búsqueda Inteligente",
        descripcion: "Encuentra cualquier juego escribiendo su nombre, con resultados filtrados al instante.",
        icono: <FaSearch className="service-icon" />
        }
    ];

    return (
        <section className="services-container">
        <h2 className="services-title">Servicios de Plataforma</h2>
        <div className="services-grid">
            {serviciosList.map((servicio) => (
            <div key={servicio.id} className="service-card">
                <div className="icon-wrapper">
                {servicio.icono}
                </div>
                <h3>{servicio.titulo}</h3>
                <p>{servicio.descripcion}</p>
            </div>
            ))}
        </div>
        </section>
    );
};

export default Services