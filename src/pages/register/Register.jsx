import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    FaUser,
    FaLock,
    FaEnvelope,
    FaGamepad,
    FaEye,
    FaEyeSlash,
    FaCheckCircle,
    FaExclamationTriangle,
    FaSignInAlt,
    FaTimes
} from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from 'firebase/auth';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import 'aos/dist/aos.css';
import { authFirebase, googleProvider } from '../../firebase';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [googleCargando, setGoogleCargando] = useState(false);
    
    // Estado para el modal de términos
    const [showTerms, setShowTerms] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> Las contraseñas no coinciden</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>Verifica que ambos campos sean idénticos</span>
                </div>,
                { autoClose: 4500 }
            );
            return;
        }

        if (!acceptTerms) {
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> Términos no aceptados</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>Debes aceptar los términos de la arena para continuar</span>
                </div>,
                { autoClose: 4500 }
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const userCredential = await createUserWithEmailAndPassword(authFirebase, email, password);
            const user = userCredential.user;

            if (username.trim()) {
                await updateProfile(user, { displayName: username.trim() });
            }

            toast.success(
                <div>
                    <strong><FaCheckCircle /> ¡Registro exitoso!</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>Bienvenido a la escuadra, {username.trim() || 'Gamer'}</span>
                </div>,
                { autoClose: 3500 }
            );

            setUsername('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            setAcceptTerms(false);
            navigate('/');

        } catch (error) {
            console.error(error);
            let mensaje;
            switch (error.code) {
                case "auth/email-already-in-use": mensaje = "Este correo ya está registrado"; break;
                case "auth/invalid-email": mensaje = "Correo inválido"; break;
                case "auth/weak-password": mensaje = "La contraseña debe tener al menos 6 caracteres"; break;
                default: mensaje = error.message;
            }
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> No se pudo completar el registro</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{mensaje}</span>
                </div>,
                { autoClose: 5000 }
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleRegister = async () => {
        setGoogleCargando(true);
        try {
            const result = await signInWithPopup(authFirebase, googleProvider);
            const user = result.user;
            const gamertag = user.displayName || (user.email ? user.email.split('@')[0] : 'Gamer');

            toast.success(
                <div>
                    <strong><FaSignInAlt /> ¡Bienvenido!</strong>
                    <br />
                    <span style={{ fontSize: '0.9rem' }}>Tu cuenta quedó lista, {gamertag}</span>
                </div>,
                { autoClose: 3500 }
            );
            navigate('/');
        } catch (error) {
            console.error(error);
            if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
                toast.error(<div><strong><FaExclamationTriangle /> Error con Google</strong></div>);
            }
        } finally {
            setGoogleCargando(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-master-grid" data-aos="zoom-in">
                {/* Panel Izquierdo */}
                <div className="register-branding-panel">
                    <div className="branding-overlay"></div>
                    <div className="branding-content" data-aos="fade-up" data-aos-delay="300">
                        <div className="branding-logo">
                            <FaGamepad className="logo-icon-gaming" />
                            <span>POLI<span>GAMER</span></span>
                        </div>
                        <p className="branding-quote">CREA TU AVATAR. UNE A LA ESCUADRA.</p>
                        <div className="branding-hud-specs">
                            <span>SECURE_CORE: ACTIVE</span>
                            <span>DATABASE: LINKED</span>
                        </div>
                    </div>
                    <div className="laser-scanline"></div>
                </div>

                {/* Panel Derecho */}
                <div className="register-form-panel" data-aos="fade-left" data-aos-delay="200">
                    <div className="form-header">
                        <h2>Crear <span>Cuenta</span></h2>
                        <p>Únete a la comunidad competitiva e institucional</p>
                    </div>

                    <button type="button" className="btn-google-auth" onClick={handleGoogleRegister} disabled={googleCargando}>
                        <FcGoogle /> {googleCargando ? 'Conectando...' : 'Registrarse con Google'}
                    </button>

                    <div className="auth-divider"><span>o con tu correo</span></div>

                    <form onSubmit={handleRegister} className="auth-form">
                        <div className="input-hud-group">
                            <label>Nombre de Usuario (Gamertag)</label>
                            <div className="input-wrapper">
                                <FaUser className="input-hud-icon" />
                                <input type="text" placeholder="Ej. FuryAlred" value={username} onChange={(e) => setUsername(e.target.value)} required />
                                <div className="input-hud-border"></div>
                            </div>
                        </div>

                        <div className="input-hud-group">
                            <label>Correo Electrónico Institucional</label>
                            <div className="input-wrapper">
                                <FaEnvelope className="input-hud-icon" />
                                <input type="email" placeholder="tu.apellido@epn.edu.ec" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                <div className="input-hud-border"></div>
                            </div>
                        </div>

                        <div className="input-hud-group">
                            <label>Establecer Contraseña</label>
                            <div className="input-wrapper">
                                <FaLock className="input-hud-icon" />
                                <input type={showPassword ? "text" : "password"} placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                <button type="button" className="toggle-password-btn" onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                                <div className="input-hud-border"></div>
                            </div>
                        </div>

                        <div className="input-hud-group">
                            <label>Confirmar Contraseña</label>
                            <div className="input-wrapper">
                                <FaLock className="input-hud-icon" />
                                <input type={showPassword ? "text" : "password"} placeholder="Repite tu contraseña" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                                <div className="input-hud-border"></div>
                            </div>
                        </div>

                        <div className="form-utility-row">
                            <label className="custom-checkbox-container">
                                <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} />
                                <span className="checkmark"></span>
                                <span>Acepto los </span>
                                <button 
                                    type="button" 
                                    className="btn-link-terms" 
                                    onClick={(e) => { e.preventDefault(); setShowTerms(true); }}
                                >
                                    términos de la arena
                                </button>
                            </label>
                        </div>

                        <motion.button whileTap={{ scale: 0.97 }} type="submit" className="btn-register-submit" disabled={isSubmitting}>
                            <span className="btn-glitch-text">{isSubmitting ? 'Inicializando...' : 'Inicializar Perfil'}</span>
                            <div className="btn-laser-glow"></div>
                        </motion.button>
                    </form>

                    <div className="form-footer-redirect">
                        <p>¿Ya eres miembro? <a href="/login">Iniciar Sesión</a></p>
                    </div>
                </div>
            </div>

            {/* Modal de Términos */}
            {showTerms && (
                <div className="terms-modal-overlay" onClick={() => setShowTerms(false)}>
                    <div className="terms-modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={() => setShowTerms(false)}><FaTimes /></button>
                        <h3>Términos y Condiciones</h3>
                        <div className="terms-body">
                            <p>Al registrarte y utilizar POLIGAMER, aceptas cumplir con estos términos y condiciones de uso. La plataforma tiene como objetivo brindar una comunidad segura para gamers, permitiendo la interacción entre usuarios, el acceso a contenido relacionado con videojuegos y el uso de herramientas de recomendación. Los usuarios se comprometen a proporcionar información verídica, respetar a los demás miembros, evitar comportamientos ofensivos, fraudulentos o que afecten el correcto funcionamiento del servicio. POLIGAMER se reserva el derecho de modificar, suspender o eliminar cuentas que incumplan las normas establecidas. El contenido generado por los usuarios debe respetar los derechos de propiedad intelectual y no infringir leyes vigentes. La plataforma puede actualizar sus funcionalidades, políticas de privacidad y condiciones de uso cuando sea necesario para mejorar la experiencia del usuario. Al continuar utilizando POLIGAMER, el usuario reconoce y acepta estas condiciones, así como el uso responsable de la plataforma y sus servicios.
</p>
                        </div>
                        <button className="btn-close-modal" onClick={() => setShowTerms(false)}>Entendido</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Register;