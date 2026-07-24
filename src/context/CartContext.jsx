import { createContext, useContext, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { FaCheckCircle, FaExclamationTriangle, FaShoppingCart, FaInfoCircle } from 'react-icons/fa';
import { dbFirebase } from "../firebase";
import { useAuth } from './AuthContext';

// ==========================================================================
// CartContext
// El carrito y la biblioteca viven en Firestore (usuarios/{uid}.carrito y
// .biblioteca), así que persisten entre sesiones y dispositivos. Cada item
// se guarda "desnormalizado" (una copia de nombre/imagen/precio/descuento)
// para no depender de que el juego siga existiendo en el catálogo.
// ==========================================================================

const CartContext = createContext(null);

export const useCart = () => {
    const ctx = useContext(CartContext);
    if (!ctx) {
        throw new Error('useCart debe usarse dentro de <CartProvider>');
    }
    return ctx;
};

export const precioFinal = (juego) => {
    const base = Number(juego.precio) || 0;
    const descuento = Number(juego.descuento) || 0;
    return +(base * (1 - descuento / 100)).toFixed(2);
};

export const CartProvider = ({ children }) => {
    const { usuario, perfil } = useAuth();

    const carrito = perfil?.carrito || [];
    const biblioteca = perfil?.biblioteca || [];

    // Estado único de apertura del drawer. Antes cada <CartDrawer /> (el de
    // escritorio y el del menú móvil) tenía su propio useState interno, lo
    // que generaba dos <aside> del carrito montados a la vez. Centralizarlo
    // aquí permite tener un solo panel real (renderizado por portal) que
    // cualquiera de los botones "carrito" pueda abrir/cerrar.
    const [carritoAbierto, setCarritoAbierto] = useState(false);
    const abrirCarrito = () => setCarritoAbierto(true);
    const cerrarCarrito = () => setCarritoAbierto(false);

    const guardarCarrito = async (nuevoCarrito) => {
        if (!usuario) return;
        await updateDoc(doc(dbFirebase, 'usuarios', usuario.uid), { carrito: nuevoCarrito });
    };

    const yaEnBiblioteca = (id) => biblioteca.some((j) => j.id === id);
    const yaEnCarrito = (id) => carrito.some((j) => j.id === id);

    const agregarAlCarrito = async (juego) => {
        if (!usuario) {
            toast.info(
                <div>
                    <strong><FaInfoCircle /> Inicia sesión</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>Debes iniciar sesión para comprar juegos</span>
                </div>
            );
            return;
        }
        if (yaEnBiblioteca(juego.id)) {
            toast.info(`Ya tienes "${juego.nombre}" en tu biblioteca`);
            return;
        }
        if (yaEnCarrito(juego.id)) {
            toast.info(`"${juego.nombre}" ya está en tu carrito`);
            return;
        }

        const item = {
            id: juego.id,
            nombre: juego.nombre,
            imagen: juego.imagen,
            plataforma: juego.plataforma,
            genero: juego.genero,
            precio: Number(juego.precio) || 0,
            descuento: Number(juego.descuento) || 0,
        };

        try {
            await guardarCarrito([...carrito, item]);
            toast.success(
                <div>
                    <strong><FaShoppingCart /> Añadido al carrito</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>{juego.nombre}</span>
                </div>,
                { autoClose: 2500 }
            );
        } catch (error) {
            console.error(error);
            toast.error('No se pudo añadir el juego al carrito');
        }
    };

    const quitarDelCarrito = async (id) => {
        try {
            await guardarCarrito(carrito.filter((j) => j.id !== id));
        } catch (error) {
            console.error(error);
            toast.error('No se pudo quitar el juego del carrito');
        }
    };

    const vaciarCarrito = async () => {
        try {
            await guardarCarrito([]);
        } catch (error) {
            console.error(error);
            toast.error('No se pudo vaciar el carrito');
        }
    };

    const total = carrito.reduce((acc, j) => acc + precioFinal(j), 0);

    const finalizarCompra = async () => {
        if (!usuario || carrito.length === 0) return;

        try {
            const nuevosEnBiblioteca = carrito
                .filter((j) => !yaEnBiblioteca(j.id))
                .map((j) => ({
                    ...j,
                    precioPagado: precioFinal(j),
                    compradoEn: new Date().toISOString(),
                }));

            await updateDoc(doc(dbFirebase, 'usuarios', usuario.uid), {
                biblioteca: [...biblioteca, ...nuevosEnBiblioteca],
                carrito: [],
            });

            toast.success(
                <div>
                    <strong><FaCheckCircle /> ¡Compra realizada!</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>
                        {nuevosEnBiblioteca.length} {nuevosEnBiblioteca.length === 1 ? 'juego añadido' : 'juegos añadidos'} a tu biblioteca
                    </span>
                </div>,
                { autoClose: 4000 }
            );
        } catch (error) {
            console.error(error);
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> No se pudo completar la compra</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                </div>
            );
        }
    };

    const value = {
        carrito,
        biblioteca,
        total,
        precioFinal,
        carritoAbierto,
        abrirCarrito,
        cerrarCarrito,
        yaEnBiblioteca,
        yaEnCarrito,
        agregarAlCarrito,
        quitarDelCarrito,
        vaciarCarrito,
        finalizarCompra,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};