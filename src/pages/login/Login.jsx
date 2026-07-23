import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaLock, FaGamepad, FaEye, FaEyeSlash, FaSignInAlt, FaExclamationTriangle } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import { signInWithEmailAndPassword, signInWithPopup, fetchSignInMethodsForEmail } from 'firebase/auth';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import 'aos/dist/aos.css';
import { authFirebase, googleProvider } from '../../firebase';
import './Login.css';

// AOS se inicializa de forma centralizada en <AOSManager /> (ver App.jsx).

const Login = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [googleCargando, setGoogleCargando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const userCredential = await signInWithEmailAndPassword(
                authFirebase,
                email,
                password
            );

            const user = userCredential.user;

            console.log("Usuario autenticado:", user);

            const gamertag = user.displayName || (user.email ? user.email.split('@')[0] : 'Gamer');
            toast.success(
                <div>
                    <strong><FaSignInAlt /> ¡Sesión iniciada!</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>Bienvenido de vuelta, {gamertag}</span>
                </div>,
                { autoClose: 3500 }
            );

            navigate('/');

        } catch (error) {
            console.error(error);

            let mensaje;
            switch (error.code) {
                case 'auth/user-not-found':
                    mensaje = 'No existe una cuenta con este correo';
                    break;

                case 'auth/wrong-password':
                    mensaje = 'Contraseña incorrecta';
                    break;

                case 'auth/invalid-email':
                    mensaje = 'Correo inválido';
                    break;

                case 'auth/invalid-credential':
                    // Firebase moderno agrupa "no existe" y "clave incorrecta"
                    // en un mismo código por seguridad; lo verificamos aparte
                    // para poder avisar con claridad cuando la cuenta no existe.
                    try {
                        const metodos = await fetchSignInMethodsForEmail(authFirebase, email);
                        mensaje = metodos.length === 0
                            ? 'No existe una cuenta registrada con este correo'
                            : 'Contraseña incorrecta';
                    } catch {
                        mensaje = 'Correo o contraseña incorrectos';
                    }
                    break;

                case 'auth/too-many-requests':
                    mensaje = 'Demasiados intentos fallidos. Intenta de nuevo más tarde';
                    break;

                case 'auth/operation-not-allowed':
                    mensaje = 'El inicio de sesión con correo y contraseña no está habilitado. Contacta al administrador del sitio';
                    break;

                default:
                    mensaje = error.message;
            }

            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> No se pudo iniciar sesión</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{mensaje}</span>
                </div>,
                { autoClose: 5000 }
            );
        }
    };

    const handleGoogleLogin = async () => {
        setGoogleCargando(true);
        try {
            const result = await signInWithPopup(authFirebase, googleProvider);
            const user = result.user;
            const gamertag = user.displayName || (user.email ? user.email.split('@')[0] : 'Gamer');

            toast.success(
                <div>
                    <strong><FaSignInAlt /> ¡Sesión iniciada!</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>Bienvenido, {gamertag}</span>
                </div>,
                { autoClose: 3500 }
            );

            navigate('/');
        } catch (error) {
            console.error(error);
            // El usuario cerró la ventana de Google: no es un error real.
            if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
                return;
            }

            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> No se pudo iniciar sesión con Google</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                </div>,
                { autoClose: 5000 }
            );
        } finally {
            setGoogleCargando(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-master-grid" data-aos="zoom-in">

                {/* Panel Izquierdo */}
                <div className="login-branding-panel">
                    <div className="branding-overlay"></div>

                    <div
                        className="branding-content"
                        data-aos="fade-up"
                        data-aos-delay="300"
                    >
                        <div className="branding-logo">
                            <FaGamepad className="logo-icon-gaming" />
                            <span>POLI<span>GAMER</span></span>
                        </div>

                        <p className="branding-quote">
                            CONECTA. COMPITE. DOMINA.
                        </p>

                        <div className="branding-hud-specs">
                            <span>SYS.STATUS: ONLINE</span>
                            <span>NODE: EPN-QUITO</span>
                        </div>
                    </div>

                    <div className="laser-scanline"></div>
                </div>

                {/* Panel Derecho */}
                <div
                    className="login-form-panel"
                    data-aos="fade-left"
                    data-aos-delay="200"
                >
                    <div className="form-header">
                        <h2>
                            Iniciar <span>Sesión</span>
                        </h2>
                        <p>
                            Ingresa tus credenciales para acceder a la plataforma
                        </p>
                    </div>

                    <button
                        type="button"
                        className="btn-google-auth"
                        onClick={handleGoogleLogin}
                        disabled={googleCargando}
                    >
                        <FcGoogle />
                        {googleCargando ? 'Conectando...' : 'Continuar con Google'}
                    </button>

                    <div className="auth-divider">
                        <span>o con tu correo</span>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">

                        {/* Email */}
                        <div className="input-hud-group">
                            <label>Identificación de Usuario</label>

                            <div className="input-wrapper">
                                <FaUser className="input-hud-icon" />

                                <input
                                    type="email"
                                    placeholder="ejemplo@epn.edu.ec"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />

                                <div className="input-hud-border"></div>
                            </div>
                        </div>

                        {/* Password */}
                        <div className="input-hud-group">
                            <label>Clave de Acceso</label>

                            <div className="input-wrapper">
                                <FaLock className="input-hud-icon" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="toggle-password-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>

                                <div className="input-hud-border"></div>
                            </div>
                        </div>

                        {/* Opciones */}
                        <div className="form-utility-row">
                            <label className="custom-checkbox-container">
                                <input type="checkbox" />
                                <span className="checkmark"></span>
                                Mantener sesión activa
                            </label>

                            <a
                                href="#recuperar"
                                className="forgot-password-link"
                            >
                                ¿Olvidaste tu clave?
                            </a>
                        </div>

                        {/* Botón */}
                        <motion.button
                            whileTap={{ scale: 0.97 }}
                            type="submit"
                            className="btn-login-submit"
                        >
                            <span className="btn-glitch-text">
                                Autenticar Usuario
                            </span>

                            <div className="btn-laser-glow"></div>
                        </motion.button>
                    </form>

                    {/* Registro */}
                    <div className="form-footer-redirect">
                        <p>
                            ¿Aún no tienes cuenta?{' '}
                            <a href="/register">
                                Crear cuenta institucional
                            </a>
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Login;