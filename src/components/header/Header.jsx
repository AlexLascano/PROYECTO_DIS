import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { signOut } from 'firebase/auth';
import {
    FaGamepad,
    FaSignOutAlt,
    FaUser,
    FaSun,
    FaMoon,
    FaExclamationTriangle,
    FaStore,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { authFirebase } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import CartDrawer from '../cart/CartDrawer';
import './Header.css';

const Header = () => {
    const navigate = useNavigate();
    const { usuario, perfil, esAdmin } = useAuth();
    const [menuActive, setMenuActive] = useState(false);
    const headerRef = useRef(null);
    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'dark';
        return localStorage.getItem('poligamer-theme') || 'dark';
    });

    const gamertag = perfil?.nombre
        || usuario?.displayName
        || (usuario?.email ? usuario.email.split('@')[0] : 'Gamer');
    const foto = perfil?.foto || usuario?.photoURL || '';

    // ☀️🌙 Aplica el tema a toda la web (atributo global en <html>)
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('poligamer-theme', theme);
    }, [theme]);

    // Publica la altura real del header como variable CSS (--header-h).
    // El menú desplegable en móvil/tablet la usa para calcular su propia
    // altura y así cubrir SIEMPRE el resto de la pantalla, sin importar
    // cuánto contenido tenga (antes su altura dependía solo de su propio
    // contenido y dejaba ver la página de fondo, ej. el formulario de
    // Login, por debajo de los botones "Iniciar sesión"/"Registrarse").
    useEffect(() => {
        const actualizarAltura = () => {
            if (headerRef.current) {
                document.documentElement.style.setProperty(
                    '--header-h',
                    `${headerRef.current.offsetHeight}px`
                );
            }
        };
        actualizarAltura();
        window.addEventListener('resize', actualizarAltura);
        return () => window.removeEventListener('resize', actualizarAltura);
    }, []);

    // Bloquea el scroll de fondo mientras el menú móvil está abierto.
    useEffect(() => {
        document.body.style.overflow = menuActive ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [menuActive]);

    const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    const toggleMenu = () => setMenuActive(!menuActive);
    const closeMenu = () => setMenuActive(false);

    const handleLogout = async () => {
        try {
            const nombreSaliente = gamertag;
            await signOut(authFirebase);
            closeMenu();
            toast.info(
                <div>
                    <strong><FaSignOutAlt /> Sesión cerrada</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>¡Hasta pronto, {nombreSaliente}!</span>
                </div>,
                { autoClose: 3000 }
            );
            navigate('/login');
        } catch (error) {
            console.log(error);
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> No se pudo cerrar sesión</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                </div>,
                { autoClose: 5000 }
            );
        }
    };

    // Chip del gamertag: ahora es un enlace directo a "Configurar perfil".
    const GamertagLink = ({ className = '' }) => (
        <Link
            to="/perfil"
            onClick={closeMenu}
            className={`header-gamertag ${className}`}
            title="Configurar perfil"
        >
            <div className="header-gamertag-avatar">
                {foto ? <img src={foto} alt={gamertag} /> : <FaUser />}
            </div>
            <div className="header-gamertag-info">
                <span className="header-gamertag-label">Gamertag</span>
                <span className="header-gamertag-name">{gamertag}</span>
            </div>
        </Link>
    );

    return (
        <header className="header" ref={headerRef}>
            <div className="header-logo">
                <Link to="/" onClick={closeMenu} className="header-logo-link">
                    <h2>Poli<span>Gamer</span></h2>
                </Link>
            </div>

            <nav className={`header-nav ${menuActive ? 'active' : ''}`}>
                <ul>
                    <li>
                        <Link to="/" onClick={closeMenu}>Inicio</Link>
                    </li>
                    <li>
                        <Link to="/catalogo" onClick={closeMenu}>
                            <FaStore style={{ marginRight: '0.4rem' }} />
                            Catálogo
                        </Link>
                    </li>
                    <li>
                        <Link to="/about" onClick={closeMenu}>Acerca de nosotros</Link>
                    </li>
                    <li>
                        <Link to="/service" onClick={closeMenu}>Servicios</Link>
                    </li>
                    <li>
                        <Link to="/contact" onClick={closeMenu}>Contactos</Link>
                    </li>
                    {esAdmin && (
                        <li>
                            <Link to="/dashboard" onClick={closeMenu}>
                                <FaGamepad style={{ marginRight: '0.4rem' }} />
                                Dashboard
                            </Link>
                        </li>
                    )}
                </ul>

                {/* En móvil, el gamertag y las acciones de sesión viajan DENTRO
                    del mismo panel desplegable que los enlaces, para que nunca
                    queden cortados ni ocultos. */}
                <div className="header-mobile-actions">
                    {usuario ? (
                        <>
                            <CartDrawer mobile onOpen={closeMenu} />
                            <GamertagLink className="header-gamertag--mobile" />
                            <button className="btn-register" onClick={handleLogout}>
                                <FaSignOutAlt style={{ marginRight: '0.4rem' }} />
                                Salir
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" onClick={closeMenu} className="header-mobile-link">
                                <button className="btn-login">Iniciar sesión</button>
                            </Link>
                            <Link to="/register" onClick={closeMenu} className="header-mobile-link">
                                <button className="btn-register">Registrarse</button>
                            </Link>
                        </>
                    )}

                    <button
                        className="theme-toggle theme-toggle-mobile"
                        onClick={toggleTheme}
                        type="button"
                        aria-label="Cambiar tema"
                    >
                        {theme === 'dark' ? <FaSun /> : <FaMoon />}
                        <span>{theme === 'dark' ? 'Modo día' : 'Modo noche'}</span>
                    </button>
                </div>
            </nav>

            <div className="header-auth">
                <button
                    className="theme-toggle"
                    onClick={toggleTheme}
                    type="button"
                    aria-label="Cambiar tema"
                    title={theme === 'dark' ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
                >
                    {theme === 'dark' ? <FaSun /> : <FaMoon />}
                </button>

                {usuario && <CartDrawer />}

                {usuario ? (
                    <>
                        <GamertagLink />
                        <button className="btn-register" onClick={handleLogout}>
                            <FaSignOutAlt style={{ marginRight: '0.4rem' }} />
                            Salir
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" onClick={closeMenu}>
                            <button className="btn-login">
                                Iniciar sesión
                            </button>
                        </Link>

                        <Link to="/register" onClick={closeMenu}>
                            <button className="btn-register">
                                Registrarse
                            </button>
                        </Link>
                    </>
                )}
            </div>

            <div className={`header-hamburger ${menuActive ? 'open' : ''}`} onClick={toggleMenu}>
                <span></span>
                <span></span>
                <span></span>
            </div>
        </header>
    );
};

export default Header;