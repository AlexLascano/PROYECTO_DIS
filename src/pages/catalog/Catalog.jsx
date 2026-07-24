import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { collection, getDocs } from 'firebase/firestore';
import {
    FaWindows,
    FaGooglePlay,
    FaApple,
    FaGamepad,
    FaTag,
    FaShoppingCart,
    FaCheckCircle,
    FaFire,
    FaSearch,
} from 'react-icons/fa';
import { dbFirebase } from '../../firebase';
import { useCart } from '../../context/CartContext';
import './Catalog.css';

const plataformaIcon = (plataforma) => ({
    PC: <FaWindows />,
    Android: <FaGooglePlay />,
    iOS: <FaApple />,
}[plataforma] || <FaGamepad />);

const Catalog = () => {
    const navigate = useNavigate();
    const [juegos, setJuegos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [filtroPlataforma, setFiltroPlataforma] = useState('todas');
    const [filtroGenero, setFiltroGenero] = useState('todos');
    const [soloDescuento, setSoloDescuento] = useState(false);
    const [busqueda, setBusqueda] = useState('');

    const { agregarAlCarrito, yaEnBiblioteca, yaEnCarrito, precioFinal } = useCart();

    useEffect(() => {
        const cargarCatalogo = async () => {
            try {
                setCargando(true);
                const snapshot = await getDocs(collection(dbFirebase, 'juegos'));
                setJuegos(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
            } catch (error) {
                console.error(error);
            } finally {
                setCargando(false);
            }
        };
        cargarCatalogo();
    }, []);

    const generos = useMemo(
        () => [...new Set(juegos.map((j) => j.genero).filter(Boolean))],
        [juegos]
    );

    const ofertaDestacada = useMemo(() => {
        const conDescuento = juegos.filter((j) => Number(j.descuento) > 0);
        if (conDescuento.length === 0) return null;
        return conDescuento.reduce((mejor, actual) =>
            Number(actual.descuento) > Number(mejor.descuento) ? actual : mejor
        );
    }, [juegos]);

    const juegosFiltrados = juegos.filter((j) => {
        if (filtroPlataforma !== 'todas' && j.plataforma !== filtroPlataforma) return false;
        if (filtroGenero !== 'todos' && j.genero !== filtroGenero) return false;
        if (soloDescuento && !(Number(j.descuento) > 0)) return false;
        if (busqueda.trim() && !j.nombre?.toLowerCase().includes(busqueda.trim().toLowerCase())) return false;
        return true;
    });

    const botonEstado = (juego) => {
        if (yaEnBiblioteca(juego.id)) {
            return { texto: 'En tu biblioteca', icono: <FaCheckCircle />, disabled: true };
        }
        if (yaEnCarrito(juego.id)) {
            return { texto: 'En el carrito', icono: <FaShoppingCart />, disabled: true };
        }
        return { texto: 'Añadir al carrito', icono: <FaShoppingCart />, disabled: false };
    };

    const irADetalle = (id) => navigate(`/catalogo/${id}`);

    return (
        <div className="catalog-page">
            <div className="catalog-hero">
                <h1>CATÁLOGO <span>DE JUEGOS</span></h1>
                <p>Explora, compara y añade tus próximos títulos a la escuadra</p>
            </div>

            {ofertaDestacada && (
                <div
                    className="catalog-featured-offer"
                    onClick={() => irADetalle(ofertaDestacada.id)}
                    role="link"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter') irADetalle(ofertaDestacada.id); }}
                >
                    <div className="catalog-featured-badge">
                        <FaFire /> Mayor descuento
                    </div>

                    <img
                        src={ofertaDestacada.imagen}
                        alt={ofertaDestacada.nombre}
                        onError={(e) => {
                            e.target.src = "https://via.placeholder.com/400x220/1a1a2e/7c3aed?text=Sin+Imagen";
                        }}
                    />

                    <div className="catalog-featured-info">
                        <span className="catalog-card-genre">{ofertaDestacada.genero}</span>
                        <h2>{ofertaDestacada.nombre}</h2>
                        <p>{ofertaDestacada.descripcion}</p>

                        <div className="catalog-price-row">
                            <span className="catalog-price-old">
                                ${Number(ofertaDestacada.precio || 0).toFixed(2)}
                            </span>
                            <span className="catalog-price-new">
                                ${precioFinal(ofertaDestacada).toFixed(2)}
                            </span>
                            <span className="catalog-discount-tag">
                                <FaTag /> -{ofertaDestacada.descuento}%
                            </span>
                        </div>

                        <button
                            className="catalog-buy-btn"
                            disabled={botonEstado(ofertaDestacada).disabled}
                            onClick={(e) => {
                                e.stopPropagation();
                                agregarAlCarrito(ofertaDestacada);
                            }}
                        >
                            {botonEstado(ofertaDestacada).icono} {botonEstado(ofertaDestacada).texto}
                        </button>
                    </div>
                </div>
            )}

            <div className="catalog-filters">
                <div className="catalog-search">
                    <FaSearch className="catalog-search-icon" />
                    <input
                        type="text"
                        placeholder="Buscar juego por nombre..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                <select value={filtroPlataforma} onChange={(e) => setFiltroPlataforma(e.target.value)}>
                    <option value="todas">Todas las plataformas</option>
                    <option value="PC">PC / Windows</option>
                    <option value="Android">Android</option>
                    <option value="iOS">iOS</option>
                </select>

                <select value={filtroGenero} onChange={(e) => setFiltroGenero(e.target.value)}>
                    <option value="todos">Todos los géneros</option>
                    {generos.map((g) => (
                        <option key={g} value={g}>{g}</option>
                    ))}
                </select>

                <label className="catalog-discount-filter">
                    <input
                        type="checkbox"
                        checked={soloDescuento}
                        onChange={(e) => setSoloDescuento(e.target.checked)}
                    />
                    Solo con descuento
                </label>
            </div>

            {cargando && <div className="catalog-empty">⏳ Cargando catálogo...</div>}

            {!cargando && juegosFiltrados.length === 0 && (
                <div className="catalog-empty">🎮 No hay juegos que coincidan con el filtro</div>
            )}

            <div className="catalog-grid">
                {juegosFiltrados.map((juego) => {
                    const tieneDescuento = Number(juego.descuento) > 0;
                    const estado = botonEstado(juego);

                    return (
                        <div
                            className="catalog-card"
                            key={juego.id}
                            onClick={() => irADetalle(juego.id)}
                            role="link"
                            tabIndex={0}
                            onKeyDown={(e) => { if (e.key === 'Enter') irADetalle(juego.id); }}
                        >
                            <div className="catalog-card-cover-wrapper">
                                <img
                                    src={juego.imagen}
                                    alt={juego.nombre}
                                    className="catalog-card-cover"
                                    onError={(e) => {
                                        e.target.src = "https://via.placeholder.com/300x160/1a1a2e/7c3aed?text=Sin+Imagen";
                                    }}
                                />
                                <span className="catalog-card-platform">{plataformaIcon(juego.plataforma)}</span>
                                {tieneDescuento && (
                                    <span className="catalog-card-discount">
                                        <FaTag /> -{juego.descuento}%
                                    </span>
                                )}
                            </div>

                            <div className="catalog-card-info">
                                <h3>{juego.nombre}</h3>
                                <span className="catalog-card-genre">{juego.genero}</span>
                                <p>{juego.descripcion}</p>

                                <div className="catalog-price-row">
                                    {tieneDescuento && (
                                        <span className="catalog-price-old">
                                            ${Number(juego.precio || 0).toFixed(2)}
                                        </span>
                                    )}
                                    <span className="catalog-price-new">
                                        ${precioFinal(juego).toFixed(2)}
                                    </span>
                                </div>

                                <button
                                    className="catalog-buy-btn"
                                    disabled={estado.disabled}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        agregarAlCarrito(juego);
                                    }}
                                >
                                    {estado.icono} {estado.texto}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Catalog;