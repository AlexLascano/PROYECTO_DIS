import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { FaShoppingCart, FaTimes, FaTrashAlt, FaTag, FaCheckCircle } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './CartDrawer.css';

const CartDrawer = ({ mobile = false, onOpen }) => {
    const { usuario } = useAuth();
    const {
        carrito, total, precioFinal, quitarDelCarrito, vaciarCarrito, finalizarCompra,
        carritoAbierto: abierto, abrirCarrito, cerrarCarrito,
    } = useCart();
    const navigate = useNavigate();

    // Bloquea el scroll del fondo mientras el carrito está abierto (una sola
    // vez, sin importar cuál de los dos botones lo haya abierto).
    useEffect(() => {
        if (!mobile) {
            document.body.style.overflow = abierto ? 'hidden' : '';
        }
        return () => {
            if (!mobile) document.body.style.overflow = '';
        };
    }, [abierto, mobile]);

    if (!usuario) return null;

    const cerrar = () => cerrarCarrito();
    const abrir = () => {
        abrirCarrito();
        onOpen?.();
    };

    const confirmarCompra = async () => {
        await finalizarCompra();
        cerrar();
        navigate('/perfil');
    };

    const handleComprar = () => {
        // Aviso de confirmación con el mismo estilo del resto de la app,
        // en vez de completar la compra directamente al primer clic.
        toast(
            ({ closeToast }) => (
                <div className="confirm-toast">
                    <strong className="confirm-toast-title confirm-toast-title--info">
                        <FaShoppingCart /> ¿Confirmar tu compra?
                    </strong>
                    <p className="confirm-toast-desc">
                        Estás por comprar {carrito.length} {carrito.length === 1 ? 'juego' : 'juegos'} por un total de <strong>${total.toFixed(2)}</strong>.
                    </p>
                    <div className="confirm-toast-actions">
                        <button
                            type="button"
                            className="confirm-toast-btn confirm-toast-btn--confirm"
                            onClick={async () => {
                                closeToast();
                                await confirmarCompra();
                            }}
                        >
                            <FaCheckCircle /> Continuar
                        </button>
                        <button
                            type="button"
                            className="confirm-toast-btn confirm-toast-btn--cancel"
                            onClick={closeToast}
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            ),
            {
                toastId: 'confirm-compra',
                autoClose: false,
                closeOnClick: false,
                draggable: false,
                closeButton: true,
                icon: false,
                className: 'confirm-toast-container',
            }
        );
    };

    return (
        <>
            <button
                className={`cart-trigger ${mobile ? 'cart-trigger--mobile' : ''}`}
                onClick={abrir}
                type="button"
                aria-label="Carrito de compras"
                title="Carrito de compras"
            >
                <FaShoppingCart />
                {mobile && <span>Carrito</span>}
                {carrito.length > 0 && <span className="cart-badge">{carrito.length}</span>}
            </button>

            {/* El panel real solo lo monta la instancia de escritorio (siempre
                presente en el DOM, aunque esté oculta por CSS en móvil) y se
                renderiza vía Portal directo a <body>. Así evitamos: (a) tener
                dos <aside> del carrito a la vez, y (b) que quede "atrapado"
                dentro de .header-nav, cuyo backdrop-filter convierte a los
                hijos position:fixed en relativos a ese panel en vez del
                viewport. */}
            {!mobile && createPortal(
                <>
                    {abierto && <div className="cart-overlay" onClick={cerrar}></div>}

                    <aside className={`cart-drawer ${abierto ? 'open' : ''}`}>
                    <div className="cart-drawer-header">
                        <h3><FaShoppingCart /> Tu carrito</h3>
                        <button className="cart-close-btn" onClick={cerrar} type="button" aria-label="Cerrar carrito">
                            <FaTimes />
                        </button>
                    </div>

                    {carrito.length === 0 ? (
                        <div className="cart-empty">
                            <p>🛒 Tu carrito está vacío</p>
                            <span>Explora el catálogo y añade tus próximos juegos</span>
                        </div>
                    ) : (
                        <>
                            <div className="cart-items">
                                {carrito.map((j) => (
                                    <div className="cart-item" key={j.id}>
                                        <img
                                            src={j.imagen}
                                            alt={j.nombre}
                                            onError={(e) => {
                                                e.target.src = "https://via.placeholder.com/80x60/1a1a2e/7c3aed?text=%20";
                                            }}
                                        />
                                        <div className="cart-item-info">
                                            <span className="cart-item-name">{j.nombre}</span>
                                            <span className="cart-item-platform">{j.plataforma}</span>
                                            <div className="cart-item-price">
                                                {j.descuento > 0 ? (
                                                    <>
                                                        <span className="cart-item-price-old">
                                                            ${Number(j.precio).toFixed(2)}
                                                        </span>
                                                        <span className="cart-item-price-new">
                                                            ${precioFinal(j).toFixed(2)}
                                                        </span>
                                                        <span className="cart-item-discount">
                                                            <FaTag /> -{j.descuento}%
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="cart-item-price-new">
                                                        ${Number(j.precio).toFixed(2)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            className="cart-item-remove"
                                            onClick={() => quitarDelCarrito(j.id)}
                                            type="button"
                                            aria-label={`Quitar ${j.nombre} del carrito`}
                                        >
                                            <FaTrashAlt />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="cart-footer">
                                <div className="cart-total-row">
                                    <span>Total</span>
                                    <span className="cart-total-value">${total.toFixed(2)}</span>
                                </div>
                                <button className="cart-checkout-btn" onClick={handleComprar} type="button">
                                    Finalizar compra
                                </button>
                                <button className="cart-clear-btn" onClick={vaciarCarrito} type="button">
                                    Vaciar carrito
                                </button>
                            </div>
                        </>
                    )}
                    </aside>
                </>,
                document.body
            )}
        </>
    );
};

export default CartDrawer;