import { useAuth } from "./useAuth";

import {
    ROLES,
    hasPermission,
} from "../config/permissions";

import type {
    BusinessRole,
} from "../types/auth";

export function usePermission() {
    const { session } = useAuth();

    const role = session?.activeBusiness?.role;

    const can = (
        allowedRoles: readonly BusinessRole[]
    ): boolean => {
        return hasPermission(role, allowedRoles);
    };

    return {
        role,

        can,

        isOwner: role === "OWNER",

        isManager: role === "MANAGER",

        isCashier: role === "CASHIER",

        canManage: can(ROLES.MANAGEMENT),
    };
}