import {
    Navigate,
    Outlet,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
    hasPermission,
} from "../../config/permissions";

import type {
    BusinessRole,
} from "../../types/auth";

interface RoleRouteProps {
    allowedRoles: readonly BusinessRole[];
}

function RoleRoute({
    allowedRoles,
}: RoleRouteProps) {
    const { session } = useAuth();

    const role = session?.activeBusiness?.role;

    if (!role) {
        return (
            <Navigate
                to="/select-business"
                replace
            />
        );
    }

    if (!hasPermission(role, allowedRoles)) {
        return (
            <Navigate
                to={role === "CASHIER" ? "/sales" : "/"}
                replace
            />
        );
    }

    return <Outlet />;
}

export default RoleRoute;