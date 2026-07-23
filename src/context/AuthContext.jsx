import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { authFirebase, dbFirebase } from "../firebase";

// ==========================================================================
// AuthContext
// Centraliza:
//  - la sesión de Firebase Auth (usuario)
//  - el documento de perfil en Firestore usuarios/{uid} (perfil), que
//    guarda: rol ('admin' | 'cliente'), nombre, foto, descripcion,
//    biblioteca (juegos comprados) y carrito (persistente entre sesiones).
//
// Cómo asignar un admin:
//  Este proyecto NO tiene panel para asignar roles. Para convertir una
//  cuenta en administradora, abre Firebase Console > Firestore Database >
//  colección "usuarios" > el documento con el UID de esa cuenta, y cambia
//  manualmente el campo "rol" de "cliente" a "admin".
// ==========================================================================

const AuthContext = createContext(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth debe usarse dentro de <AuthProvider>');
    }
    return ctx;
};

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let unsubscribePerfil = null;

        const unsubscribeAuth = onAuthStateChanged(authFirebase, async (user) => {
            if (unsubscribePerfil) {
                unsubscribePerfil();
                unsubscribePerfil = null;
            }

            setUsuario(user);

            if (!user) {
                setPerfil(null);
                setCargando(false);
                return;
            }

            try {
                const perfilRef = doc(dbFirebase, 'usuarios', user.uid);
                const snap = await getDoc(perfilRef);

                if (!snap.exists()) {
                    // Primer login (registro por email o primer Google Sign-In):
                    // creamos el perfil por defecto como "cliente".
                    const gamertag = user.displayName
                        || (user.email ? user.email.split('@')[0] : 'Gamer');

                    await setDoc(perfilRef, {
                        rol: 'cliente',
                        nombre: gamertag,
                        foto: user.photoURL || '',
                        descripcion: '',
                        biblioteca: [],
                        carrito: [],
                        email: user.email || '',
                        creadoEn: serverTimestamp(),
                    });
                }

                unsubscribePerfil = onSnapshot(
                    perfilRef,
                    (docSnap) => {
                        setPerfil(docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null);
                        setCargando(false);
                    },
                    () => setCargando(false)
                );
            } catch (error) {
                console.error('Error cargando el perfil:', error);
                setCargando(false);
            }
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribePerfil) unsubscribePerfil();
        };
    }, []);

    const rol = perfil?.rol || 'cliente';
    const esAdmin = rol === 'admin';

    const value = { usuario, perfil, rol, esAdmin, cargando };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};