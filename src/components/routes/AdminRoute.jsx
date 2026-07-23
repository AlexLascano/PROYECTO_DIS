import { useEffect, useRef } from 'react';
import { Navigate } from 'react-router';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const Cargando = () => (
    <div className="route-loading">
        Cargando...
    </div>
);

// Solo deja pasar cuentas con rol === 'admin'. Los clientes que intenten
// entrar al Dashboard son redirigidos al catálogo con un aviso.
const AdminRoute = ({ children }) => {
    const { usuario, esAdmin, cargando } = useAuth();
    const avisado = useRef(false);

    useEffect(() => {
        if (!cargando && usuario && !esAdmin && !avisado.current) {
            avisado.current = true;
            toast.error('No tienes permisos de administrador para ver el panel de control');
        }
    }, [cargando, usuario, esAdmin]);

    if (cargando) return <Cargando />;
    if (!usuario) return <Navigate to="/login" replace />;
    if (!esAdmin) return <Navigate to="/catalogo" replace />;

    return children;
};

export default AdminRoute;