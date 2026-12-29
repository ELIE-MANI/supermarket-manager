import {
    Navigate,
    Outlet,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

function ProtectedRoute() {
    const {
        isAuthenticated,
        session,
    } = useAuth();

    if (!isAuthenticated || !session) {
        return <Navigate to="/login" replace />;
    }

    if (!session.activeBusiness) {
        return (
            <Navigate
                to="/select-business"
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;