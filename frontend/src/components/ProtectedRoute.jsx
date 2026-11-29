import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
    children,
    allowedRoles = []
}) {

    const { usuario, carregando } = useAuth();

    if (carregando) {
        return <div>Carregando...</div>;
    }

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    const possuiPermissao = usuario.permissoes?.some(
        permissao => allowedRoles.includes(permissao)
    );

    if (
        allowedRoles.length > 0 &&
        !possuiPermissao
    ) {
        return <Navigate to="/" replace />;
    }

    return children;
}