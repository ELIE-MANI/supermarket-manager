import { BusinessRole } from "../entities/BusinessMembership";

export const ROLES = {
    ALL: [
        BusinessRole.OWNER,
        BusinessRole.MANAGER,
        BusinessRole.CASHIER,
    ],

    MANAGEMENT: [
        BusinessRole.OWNER,
        BusinessRole.MANAGER,
    ],

    OWNER_ONLY: [
        BusinessRole.OWNER,
    ],
} as const;