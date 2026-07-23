import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { toast } from 'react-toastify';
import {
    FaUser,
    FaImage,
    FaCheckCircle,
    FaExclamationTriangle,
    FaBookOpen,
    FaUserCog,
    FaGamepad,
    FaWindows,
    FaGooglePlay,
    FaApple,
} from 'react-icons/fa';
import { authFirebase, dbFirebase } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import './Profile.css';

const plataformaIcon = (plataforma) => ({
    PC: <FaWindows />,
    Android: <FaGooglePlay />,
    iOS: <FaApple />,
}[plataforma] || <FaGamepad />);

const Profile = () => {
    const { usuario, perfil } = useAuth();
    const [tab, setTab] = useState('perfil');
    const [guardando, setGuardando] = useState(false);

    const { register, handleSubmit, watch } = useForm({
        defaultValues: {
            nombre: perfil?.nombre || '',
            foto: perfil?.foto || '',
            descripcion: perfil?.descripcion || '',
        },
    });

    const fotoPreview = watch('foto');
    const biblioteca = perfil?.biblioteca || [];

    const onSubmit = async (data) => {
        setGuardando(true);
        try {
            await updateDoc(doc(dbFirebase, 'usuarios', usuario.uid), {
                nombre: data.nombre.trim(),
                foto: data.foto.trim(),
                descripcion: data.descripcion.trim(),
            });

            await updateAuthProfile(authFirebase.currentUser, {
                displayName: data.nombre.trim(),
                photoURL: data.foto.trim(),
            });

            toast.success(
                <div>
                    <strong><FaCheckCircle /> Perfil actualizado</strong>
                </div>,
                { autoClose: 3000 }
            );
        } catch (error) {
            console.error(error);
            toast.error(
                <div>
                    <strong><FaExclamationTriangle /> No se pudo guardar</strong>
                    <br />
                    <span style={{ fontSize: '0.85rem' }}>{error.message}</span>
                </div>
            );
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="profile-page">
            <div className="profile-hero">
                <h1>MI <span>CUENTA</span></h1>
                <p>Gestiona tu identidad de escuadra y revisa tu biblioteca</p>
            </div>

            <div className="profile-tabs">
                <button
                    type="button"
                    className={`profile-tab ${tab === 'perfil' ? 'active' : ''}`}
                    onClick={() => setTab('perfil')}
                >
                    <FaUserCog /> Configurar perfil
                </button>
                <button
                    type="button"
                    className={`profile-tab ${tab === 'biblioteca' ? 'active' : ''}`}
                    onClick={() => setTab('biblioteca')}
                >
                    <FaBookOpen /> Mi biblioteca ({biblioteca.length})
                </button>
            </div>

            {tab === 'perfil' && (
                <div className="profile-panel profile-panel--perfil">
                    <div className="profile-avatar-preview">
                        {fotoPreview ? (
                            <img
                                src={fotoPreview}
                                alt="Vista previa del avatar"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        ) : (
                            <FaUser />
                        )}
                    </div>

                    <form className="profile-form" onSubmit={handleSubmit(onSubmit)}>
                        <div className="profile-field">
                            <label><FaImage /> URL de imagen de perfil</label>
                            <input
                                type="url"
                                placeholder="https://ejemplo.com/avatar.jpg"
                                {...register('foto')}
                            />
                        </div>

                        <div className="profile-field">
                            <label>Nombre / Gamertag</label>
                            <input
                                type="text"
                                placeholder="Tu gamertag"
                                {...register('nombre', { required: true })}
                            />
                        </div>

                        <div className="profile-field">
                            <label>Descripción</label>
                            <textarea
                                rows={4}
                                placeholder="Cuéntale a la escuadra sobre ti"
                                {...register('descripcion')}
                            />
                        </div>

                        <button className="profile-submit-btn" type="submit" disabled={guardando}>
                            {guardando ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </form>
                </div>
            )}

            {tab === 'biblioteca' && (
                <div className="profile-panel">
                    {biblioteca.length === 0 ? (
                        <div className="profile-empty">
                            <p>📚 Aún no tienes juegos en tu biblioteca</p>
                            <a href="/catalogo">Explora el catálogo</a>
                        </div>
                    ) : (
                        <div className="profile-library-grid">
                            {biblioteca.map((juego) => (
                                <div className="profile-library-card" key={juego.id}>
                                    <img
                                        src={juego.imagen}
                                        alt={juego.nombre}
                                        onError={(e) => {
                                            e.target.src = "https://via.placeholder.com/300x160/1a1a2e/7c3aed?text=Sin+Imagen";
                                        }}
                                    />
                                    <span className="profile-library-platform">
                                        {plataformaIcon(juego.plataforma)}
                                    </span>
                                    <div className="profile-library-info">
                                        <h3>{juego.nombre}</h3>
                                        <span>{juego.genero}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Profile;