import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

const Cargando = () => (
    <div className="route-loading">
        Cargando...
    </div>
);

// Requiere solo tener sesión iniciada (admin o cliente). Úsalo para
// páginas como el Perfil.
const PrivateRoute = ({ children }) => {
    const { usuario, cargando } = useAuth();

    if (cargando) return <Cargando />;
    if (!usuario) return <Navigate to="/login" replace />;

    return children;
};

export default PrivateRoute;