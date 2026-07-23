import { FaTrashAlt } from "react-icons/fa";
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    updateDoc,
} from 'firebase/firestore';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    FaGamepad,
    FaWindows,
    FaGooglePlay,
    FaApple,
    FaPlus,
    FaCheckCircle,
    FaExclamationTriangle,
    FaList,
    FaClock,
    FaTrash,
    FaTag,
} from 'react-icons/fa';
import { dbFirebase } from '../../firebase';
import './Dashboard.css';


const PLATAFORMAS = [
    { value: 'PC', label: 'PC / Windows', icon: <FaWindows /> },
    { value: 'Android', label: 'Android', icon: <FaGooglePlay /> },
    { value: 'iOS', label: 'iOS', icon: <FaApple /> },
];

const plataformaIcon = (plataforma) =>
    PLATAFORMAS.find((p) => p.value === plataforma)?.icon || <FaGamepad />;

const Dashboard = () => {
    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    const [juegos, setJuegos] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [ultimaActualizacion, setUltimaActualizacion] = useState('');
    const [juegoEditando, setJuegoEditando] = useState(null);
    // Evita que React.StrictMode (que en desarrollo monta los efectos dos
    // veces) dispare handleGet() dos veces y muestre la notificación de
    // "Catálogo cargado" duplicada.
    const catalogoYaSolicitado = useRef(false);

    // 📥 LISTAR JUEGOS
    const handleGet = async () => {
        try {
            setCargando(true);
            const snapshot = await getDocs(collection(dbFirebase, 'juegos'));
            const documentos = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
            setJuegos(documentos);
            setUltimaActualizacion(new Date().toLocaleTimeString());

            if (documentos.length > 0) {
                toast.info(
                    <div>
                        <strong><FaList /> Catálogo cargado</strong>
                        <br />
                        <span style={{ fontSize: '0.9rem' }}>{documentos.length} {documentos.length === 1 ? 'juego' : 'juegos'} encontrados</span>
                    </div>,
                    { autoClose: 3000 }
                );
            }
        } catch (error) {
            console.error(error);
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> Error al cargar</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                </div>,
                { autoClose: 5000 }
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        if (catalogoYaSolicitado.current) return;
        catalogoYaSolicitado.current = true;
        handleGet();
    }, []);

    const resetFormulario = () => {
        reset({ nombre: '', imagen: '', genero: '', plataforma: '', descripcion: '', precio: '', descuento: 0 });
    };

    const handleEditarJuego = (juego) => {
        setJuegoEditando(juego);
        reset({
            nombre: juego.nombre || '',
            imagen: juego.imagen || '',
            genero: juego.genero || '',
            plataforma: juego.plataforma || '',
            descripcion: juego.descripcion || '',
            precio: juego.precio ?? '',
            descuento: juego.descuento ?? 0,
        });
    };

    const cancelarEdicion = () => {
        setJuegoEditando(null);
        resetFormulario();
    };

    // ✅ CREAR O ACTUALIZAR JUEGO
    const handleGuardarJuego = async (dataForm) => {
        setGuardando(true);

        // Normalizamos precio/descuento a número antes de guardar.
        const data = {
            ...dataForm,
            precio: Number(dataForm.precio) || 0,
            descuento: Math.min(Math.max(Number(dataForm.descuento) || 0, 0), 100),
        };

        try {
            if (juegoEditando?.id) {
                const juegoRef = doc(dbFirebase, 'juegos', juegoEditando.id);
                await updateDoc(juegoRef, data);
                setJuegos((prevJuegos) => prevJuegos.map((juego) => (
                    juego.id === juegoEditando.id ? { ...juego, ...data } : juego
                )));
                setUltimaActualizacion(new Date().toLocaleTimeString());

                toast.success(
                    <div>
                        <strong><FaCheckCircle /> ¡Juego actualizado!</strong>
                        <br />
                        <span style={{ fontSize: '0.9rem' }}>"{data.nombre}" quedó modificado en el catálogo</span>
                    </div>,
                    { autoClose: 4000 }
                );
            } else {
                const docRef = await addDoc(collection(dbFirebase, 'juegos'), data);
                const nuevoJuego = { ...data, id: docRef.id };
                setJuegos((prevJuegos) => [nuevoJuego, ...prevJuegos]);
                setUltimaActualizacion(new Date().toLocaleTimeString());

                toast.success(
                    <div>
                        <strong><FaCheckCircle /> ¡Juego publicado!</strong>
                        <br />
                        <span style={{ fontSize: '0.9rem' }}>"{data.nombre}" se agregó al catálogo</span>
                    </div>,
                    { autoClose: 4000 }
                );
            }

            resetFormulario();
            setJuegoEditando(null);
        } catch (error) {
            console.error(error);
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> Error al guardar</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                </div>,
                { autoClose: 5000 }
            );
        } finally {
            setGuardando(false);
        }
    };

    const handleDelete = (id, nombre) => {
        const eliminarDefinitivamente = async (closeToast) => {
            closeToast();
            try {
                await deleteDoc(doc(dbFirebase, 'juegos', id));
                setJuegos((prevJuegos) => prevJuegos.filter((j) => j.id !== id));
                toast.success(
                    <div>
                        <strong><FaCheckCircle /> Juego eliminado</strong>
                        <br />
                        <span style={{ fontSize: '0.9rem' }}>"{nombre}" se quitó del catálogo</span>
                    </div>
                );
            } catch (error) {
                console.error(error);
                toast.error(
                    <div>
                        <strong><FaExclamationTriangle /> Error al eliminar</strong>
                        <br />
                        <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                    </div>
                );
            }
        };

        // Confirmación con el mismo estilo visual de las notificaciones,
        // en vez del cuadro nativo del navegador (window.confirm).
        toast(
            ({ closeToast }) => (
                <div className="confirm-toast">
                    <strong className="confirm-toast-title">
                        <FaExclamationTriangle /> ¿Eliminar "{nombre}"?
                    </strong>
                    <p className="confirm-toast-desc">Esta acción no se puede deshacer.</p>
                    <div className="confirm-toast-actions">
                        <button
                            type="button"
                            className="confirm-toast-btn confirm-toast-btn--danger"
                            onClick={() => eliminarDefinitivamente(closeToast)}
                        >
                            <FaTrash /> Eliminar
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
                toastId: `confirm-delete-${id}`,
                autoClose: false,
                closeOnClick: false,
                draggable: false,
                closeButton: true,
                icon: false,
                className: 'confirm-toast-container',
            }
        );
    };

    // Calcular géneros únicos
    const totalGeneros = new Set(juegos.map((j) => j.genero).filter(Boolean)).size;

    return (
        <div className="dash-page">
            {/* ========== HEADER DEL DASHBOARD ========== */}
            <header className="dash-header">
                <div className="dash-header-brand">
                    <FaGamepad className="dash-brand-icon" />
                    <div>
                        <h1>PANEL DE <span>CONTROL</span></h1>
                    </div>
                </div>
            </header>

            {/* ========== 3 ESTADÍSTICAS ========== */}
            <section className="dash-stats">
                <div className="dash-stat-card">
                    <span className="dash-stat-value">{juegos.length}</span>
                    <span className="dash-stat-label">Juegos publicados</span>
                </div>
                <div className="dash-stat-card">
                    <span className="dash-stat-value">{totalGeneros}</span>
                    <span className="dash-stat-label">Géneros distintos</span>
                </div>
                <div className="dash-stat-card">
                    <span className="dash-stat-value">{PLATAFORMAS.length}</span>
                    <span className="dash-stat-label">Plataformas</span>
                </div>
            </section>

            {/* ========== INFO DE ÚLTIMA ACTUALIZACIÓN ========== */}
            {ultimaActualizacion && (
                <div className="dash-update-info">
                    <FaClock /> Última actualización: {ultimaActualizacion}
                </div>
            )}

            <section className="dash-container">
                {/* ========== FORMULARIO CREAR ========== */}
                <section className="dash-form-panel">
                    <h2 className="dash-panel-title">
                        {juegoEditando ? '✏️ Editar' : '➕ Publicar'} <span>Juego</span>
                    </h2>
                    <p className="dash-panel-sub">
                        {juegoEditando
                            ? `Actualiza los datos de "${juegoEditando.nombre}"`
                            : 'Agrega un nuevo título al catálogo de PoliGamer'}
                    </p>

                    <form className="dash-form" onSubmit={handleSubmit(handleGuardarJuego)}>
                        <div className="dash-field">
                            <label>Nombre del juego *</label>
                            <input
                                type="text"
                                placeholder="Ej: Nexus Arena"
                                {...register('nombre', { required: 'El nombre es obligatorio' })}
                            />
                            {errors.nombre && <span className="dash-error">{errors.nombre.message}</span>}
                        </div>

                        <div className="dash-field">
                            <label>Portada (URL de imagen) *</label>
                            <input
                                type="url"
                                placeholder="https://ejemplo.com/imagen.jpg"
                                {...register('imagen', { required: 'La imagen es obligatoria' })}
                            />
                            {errors.imagen && <span className="dash-error">{errors.imagen.message}</span>}
                        </div>

                        <div className="dash-field-row">
                            <div className="dash-field">
                                <label>Género *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Shooter, RPG"
                                    {...register('genero', { required: 'El género es obligatorio' })}
                                />
                                {errors.genero && <span className="dash-error">{errors.genero.message}</span>}
                            </div>
                            <div className="dash-field">
                                <label>Plataforma *</label>
                                <select
                                    {...register('plataforma', { required: 'Selecciona una plataforma' })}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Selecciona...</option>
                                    {PLATAFORMAS.map((p) => (
                                        <option key={p.value} value={p.value}>{p.label}</option>
                                    ))}
                                </select>
                                {errors.plataforma && <span className="dash-error">{errors.plataforma.message}</span>}
                            </div>
                        </div>

                        {/* Precio y descuento */}
                        <div className="dash-field-row">
                            <div className="dash-field">
                                <label>Precio (USD) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="Ej: 19.99"
                                    {...register('precio', {
                                        required: 'El precio es obligatorio',
                                        min: { value: 0, message: 'El precio no puede ser negativo' },
                                    })}
                                />
                                {errors.precio && <span className="dash-error">{errors.precio.message}</span>}
                            </div>
                            <div className="dash-field">
                                <label>Descuento (%)</label>
                                <input
                                    type="number"
                                    step="1"
                                    min="0"
                                    max="100"
                                    placeholder="0"
                                    defaultValue={0}
                                    {...register('descuento', {
                                        min: { value: 0, message: 'Mínimo 0%' },
                                        max: { value: 100, message: 'Máximo 100%' },
                                    })}
                                />
                                {errors.descuento && <span className="dash-error">{errors.descuento.message}</span>}
                            </div>
                        </div>

                        <div className="dash-field">
                            <label>Descripción *</label>
                            <textarea
                                rows={4}
                                placeholder="Describe la mecánica y el mundo del juego"
                                {...register('descripcion', { required: 'La descripción es obligatoria' })}
                            />
                            {errors.descripcion && <span className="dash-error">{errors.descripcion.message}</span>}
                        </div>

                        <div className="dash-form-actions">
                            <button
                                className="dash-submit-btn"
                                type="submit"
                                disabled={guardando}
                            >
                                {guardando ? (
                                    <>{juegoEditando ? '⏳ Actualizando...' : '⏳ Publicando...'}</>
                                ) : (
                                    <>{juegoEditando ? '💾 Actualizar juego' : <><FaPlus /> 🚀 Publicar juego</>}</>
                                )}
                            </button>
                            {juegoEditando && (
                                <button
                                    className="dash-cancel-btn"
                                    type="button"
                                    onClick={cancelarEdicion}
                                >
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {/* ========== LISTAR JUEGOS ========== */}
                <section className="dash-list-panel">
                    <h2 className="dash-panel-title">
                        📦 Catálogo <span>de Juegos</span>
                    </h2>
                    <p className="dash-panel-sub">
                        {juegos.length} {juegos.length === 1 ? 'juego' : 'juegos'} en el catálogo
                    </p>

                    {cargando && <div className="dash-empty">⏳ Cargando catálogo...</div>}

                    {!cargando && juegos.length === 0 && (
                        <div className="dash-empty">
                            <p>🎮 Aún no hay juegos registrados</p>
                            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                Completa el formulario para agregar el primero
                            </p>
                        </div>
                    )}

                    <div className="dash-game-grid">
                        {juegos.map((juego) => (
                            <div className="dash-game-card" key={juego.id}>

                                {/* Imagen */}
                                <div className="dash-game-cover-wrapper">
                                    <img
                                        src={juego.imagen}
                                        alt={juego.nombre}
                                        className="dash-game-cover"
                                        onError={(e) => {
                                            e.target.src =
                                                "https://via.placeholder.com/300x160/1a1a2e/7c3aed?text=Sin+Imagen";
                                        }}
                                    />

                                    <span className="dash-game-platform">
                                        {plataformaIcon(juego.plataforma)}
                                    </span>

                                    {Number(juego.descuento) > 0 && (
                                        <span className="dash-game-discount">
                                            <FaTag /> -{juego.descuento}%
                                        </span>
                                    )}
                                </div>

                                {/* Botón Eliminar debajo de la imagen */}
                                <button
                                    className="dash-delete-btn"
                                    onClick={() => handleDelete(juego.id, juego.nombre)}
                                >
                                    <FaTrashAlt />
                                    Eliminar
                                </button>

                                {/* Información */}
                                <div className="dash-game-info">
                                    <h3>{juego.nombre}</h3>
                                    <span className="dash-game-genre">
                                        {juego.genero}
                                    </span>

                                    <div className="dash-game-price-row">
                                        {Number(juego.descuento) > 0 ? (
                                            <>
                                                <span className="dash-game-price-old">
                                                    ${Number(juego.precio || 0).toFixed(2)}
                                                </span>
                                                <span className="dash-game-price-new">
                                                    ${(Number(juego.precio || 0) * (1 - Number(juego.descuento) / 100)).toFixed(2)}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="dash-game-price-new">
                                                ${Number(juego.precio || 0).toFixed(2)}
                                            </span>
                                        )}
                                    </div>

                                    <p>{juego.descripcion}</p>
                                    <div className="dash-game-actions">
                                        <button
                                            type="button"
                                            className="dash-action-btn"
                                            onClick={() => handleEditarJuego(juego)}
                                        >
                                            Editar
                                        </button>
                                    </div>
                                </div>

                            </div>
                        ))}
                    </div>
                </section>
            </section>
        </div>
    );
};

export default Dashboard;