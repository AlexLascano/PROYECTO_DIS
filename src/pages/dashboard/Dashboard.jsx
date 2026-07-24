import { FaTrashAlt } from "react-icons/fa";
import { useEffect, useMemo, useRef, useState } from 'react';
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
    const genreChartRef = useRef(null);
    const platformChartRef = useRef(null);
    const pricingChartRef = useRef(null);
    const chartInstancesRef = useRef({});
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

    // Calcular métricas útiles para el administrador
    const totalGeneros = new Set(juegos.map((j) => j.genero).filter(Boolean)).size;

    const genreStats = useMemo(() => {
        const counts = {};

        juegos.forEach((juego) => {
            const genre = (juego.genero || 'Sin género').trim();
            counts[genre] = (counts[genre] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([label, value]) => ({ label, value }))
            .sort((a, b) => b.value - a.value);
    }, [juegos]);

    const platformStats = useMemo(() => {
        const counts = {};

        juegos.forEach((juego) => {
            const platform = (juego.plataforma || 'Sin plataforma').trim();
            counts[platform] = (counts[platform] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([label, value]) => ({ label, value }))
            .sort((a, b) => b.value - a.value);
    }, [juegos]);

    const pricingStats = useMemo(() => {
        const grouped = {};

        juegos.forEach((juego) => {
            const genre = (juego.genero || 'Sin género').trim();
            if (!grouped[genre]) {
                grouped[genre] = { count: 0, totalPrice: 0, totalDiscount: 0 };
            }

            grouped[genre].count += 1;
            grouped[genre].totalPrice += Number(juego.precio) || 0;
            grouped[genre].totalDiscount += Number(juego.descuento) || 0;
        });

        return Object.entries(grouped)
            .map(([label, values]) => ({
                label,
                avgPrice: values.totalPrice / values.count,
                avgDiscount: values.totalDiscount / values.count,
            }))
            .sort((a, b) => b.avgPrice - a.avgPrice);
    }, [juegos]);

    useEffect(() => {
        const destroyChart = (key) => {
            if (chartInstancesRef.current[key]) {
                chartInstancesRef.current[key].destroy();
                chartInstancesRef.current[key] = null;
            }
        };

        if (typeof window === 'undefined' || !window.Chart) return undefined;

        destroyChart('genre');
        destroyChart('platform');
        destroyChart('pricing');

        const sharedOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#e2e8f0',
                        usePointStyle: true,
                    },
                },
            },
            scales: {
                x: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(255,255,255,0.06)' },
                },
                y: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(255,255,255,0.06)' },
                },
            },
        };

        if (genreChartRef.current) {
            chartInstancesRef.current.genre = new window.Chart(genreChartRef.current, {
                type: 'bar',
                data: {
                    labels: genreStats.map((item) => item.label),
                    datasets: [
                        {
                            label: 'Juegos',
                            data: genreStats.map((item) => item.value),
                            backgroundColor: ['#22d3ee', '#8b5cf6', '#f59e0b', '#34d399', '#fb7185', '#60a5fa'],
                            borderRadius: 8,
                            borderSkipped: false,
                        },
                    ],
                },
                options: {
                    ...sharedOptions,
                    plugins: {
                        ...sharedOptions.plugins,
                        title: {
                            display: true,
                            text: 'Distribución por género',
                            color: '#f8fafc',
                            font: { weight: '700', size: 14 },
                        },
                    },
                },
            });
        }

        if (platformChartRef.current) {
            chartInstancesRef.current.platform = new window.Chart(platformChartRef.current, {
                type: 'doughnut',
                data: {
                    labels: platformStats.map((item) => item.label),
                    datasets: [
                        {
                            data: platformStats.map((item) => item.value),
                            backgroundColor: ['#22d3ee', '#8b5cf6', '#f59e0b'],
                            borderColor: '#0f172a',
                            borderWidth: 2,
                        },
                    ],
                },
                options: {
                    ...sharedOptions,
                    plugins: {
                        ...sharedOptions.plugins,
                        title: {
                            display: true,
                            text: 'Cobertura por plataforma',
                            color: '#f8fafc',
                            font: { weight: '700', size: 14 },
                        },
                    },
                },
            });
        }

        if (pricingChartRef.current) {
            chartInstancesRef.current.pricing = new window.Chart(pricingChartRef.current, {
                type: 'bar',
                data: {
                    labels: pricingStats.map((item) => item.label),
                    datasets: [
                        {
                            label: 'Precio promedio (USD)',
                            data: pricingStats.map((item) => Number(item.avgPrice.toFixed(2))),
                            backgroundColor: '#22d3ee',
                            borderRadius: 8,
                        },
                        {
                            label: 'Descuento promedio (%)',
                            data: pricingStats.map((item) => Number(item.avgDiscount.toFixed(2))),
                            backgroundColor: '#8b5cf6',
                            borderRadius: 8,
                        },
                    ],
                },
                options: {
                    ...sharedOptions,
                    plugins: {
                        ...sharedOptions.plugins,
                        title: {
                            display: true,
                            text: 'Precio y descuento por género',
                            color: '#f8fafc',
                            font: { weight: '700', size: 14 },
                        },
                    },
                },
            });
        }

        return () => {
            destroyChart('genre');
            destroyChart('platform');
            destroyChart('pricing');
        };
    }, [genreStats, platformStats, pricingStats]);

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

            {juegos.length > 0 ? (
                <section className="dash-charts-section">
                    <div className="dash-chart-card">
                        <canvas ref={genreChartRef}></canvas>
                    </div>
                    <div className="dash-chart-card">
                        <canvas ref={platformChartRef}></canvas>
                    </div>
                    <div className="dash-chart-card">
                        <canvas ref={pricingChartRef}></canvas>
                    </div>
                </section>
            ) : (
                <div className="dash-chart-empty">
                    <p>📊 Los gráficos aparecerán aquí cuando agregues juegos al catálogo.</p>
                    <span>Este panel te ayudará a monitorear la distribución por género, plataformas y estrategia de precios.</span>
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