import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { doc, getDoc } from 'firebase/firestore';
import {
    FaWindows,
    FaGooglePlay,
    FaApple,
    FaGamepad,
    FaTag,
    FaShoppingCart,
    FaCheckCircle,
    FaArrowLeft,
} from 'react-icons/fa';
import { dbFirebase } from '../../firebase';
import { useCart } from '../../context/CartContext';
import './GameDetail.css';

const plataformaIcon = (plataforma) => ({
    PC: <FaWindows />,
    Android: <FaGooglePlay />,
    iOS: <FaApple />,
}[plataforma] || <FaGamepad />);

const plataformaLabel = (plataforma) => ({
    PC: 'PC / Windows',
    Android: 'Android',
    iOS: 'iOS',
}[plataforma] || plataforma);

const GameDetail = () => {
    const { id } = useParams();

    const [juego, setJuego] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [noEncontrado, setNoEncontrado] = useState(false);

    const { agregarAlCarrito, yaEnBiblioteca, yaEnCarrito, precioFinal } = useCart();

    useEffect(() => {
        const cargarJuego = async () => {
            setCargando(true);
            setNoEncontrado(false);
            try {
                const snap = await getDoc(doc(dbFirebase, 'juegos', id));
                if (snap.exists()) {
                    setJuego({ id: snap.id, ...snap.data() });
                } else {
                    setNoEncontrado(true);
                }
            } catch (error) {
                console.error(error);
                setNoEncontrado(true);
            } finally {
                setCargando(false);
            }
        };

        cargarJuego();
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [id]);

    if (cargando) {
        return <div className="game-detail-status">⏳ Cargando juego...</div>;
    }

    if (noEncontrado || !juego) {
        return (
            <div className="game-detail-status">
                <p>🎮 No encontramos este juego</p>
                <Link to="/catalogo" className="game-detail-back-link">
                    <FaArrowLeft /> Volver al catálogo
                </Link>
            </div>
        );
    }

    const tieneDescuento = Number(juego.descuento) > 0;
    const estado = yaEnBiblioteca(juego.id)
        ? { texto: 'En tu biblioteca', icono: <FaCheckCircle /> }
        : yaEnCarrito(juego.id)
            ? { texto: 'Ya está en tu carrito', icono: <FaShoppingCart /> }
            : { texto: 'Añadir al carrito', icono: <FaShoppingCart /> };
    const compraDeshabilitada = yaEnBiblioteca(juego.id) || yaEnCarrito(juego.id);

    return (
        <div className="game-detail-page">
            <Link to="/catalogo" className="game-detail-back-link">
                <FaArrowLeft /> Volver al catálogo
            </Link>

            <div className="game-detail-grid">
                <div className="game-detail-media">
                    <img
                        src={juego.imagen}
                        alt={juego.nombre}
                        onError={(e) => {
                            e.target.src = "https://via.placeholder.com/700x420/1a1a2e/7c3aed?text=Sin+Imagen";
                        }}
                    />
                    <span className="game-detail-platform-badge">
                        {plataformaIcon(juego.plataforma)}
                    </span>
                    {tieneDescuento && (
                        <span className="game-detail-discount-badge">
                            <FaTag /> -{juego.descuento}%
                        </span>
                    )}
                </div>

                <div className="game-detail-info">
                    <span className="game-detail-genre">{juego.genero}</span>
                    <h1>{juego.nombre}</h1>

                    <div className="game-detail-platform">
                        {plataformaIcon(juego.plataforma)}
                        {plataformaLabel(juego.plataforma)}
                    </div>

                    <div className="game-detail-price-row">
                        {tieneDescuento && (
                            <span className="game-detail-price-old">
                                ${Number(juego.precio || 0).toFixed(2)}
                            </span>
                        )}
                        <span className="game-detail-price-new">
                            ${precioFinal(juego).toFixed(2)}
                        </span>
                        {tieneDescuento && (
                            <span className="game-detail-discount-tag">
                                <FaTag /> -{juego.descuento}% de descuento
                            </span>
                        )}
                    </div>

                    <button
                        className="game-detail-buy-btn"
                        disabled={compraDeshabilitada}
                        onClick={() => agregarAlCarrito(juego)}
                    >
                        {estado.icono} {estado.texto}
                    </button>

                    <h2 className="game-detail-desc-title">Descripción</h2>
                    <p className="game-detail-desc">{juego.descripcion}</p>
                </div>
            </div>
        </div>
    );
};

export default GameDetail;