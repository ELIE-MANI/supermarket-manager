import type { BusinessRole } from "../types/auth";

export const ROLES = {
    ALL: [
        "OWNER",
        "MANAGER",
        "CASHIER",
    ],

    MANAGEMENT: [
        "OWNER",
        "MANAGER",
    ],

    OWNER_ONLY: [
        "OWNER",
    ],
} as const satisfies Record<
    string,
    readonly BusinessRole[]
>;

export function hasPermission(
    role: BusinessRole | undefined,
    allowedRoles: readonly BusinessRole[]
): boolean {
    return Boolean(
        role && allowedRoles.includes(role)
    );
}