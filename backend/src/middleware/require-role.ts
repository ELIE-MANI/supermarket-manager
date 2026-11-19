
import { Response, NextFunction } from "express";

import { BusinessRole } from "../entities/BusinessMembership";
import { BusinessRequest } from "./require-business-access";

export const requireRole = (...allowedRoles: BusinessRole[]) => {
    return (
        req: BusinessRequest,
        res: Response,
        next: NextFunction
    ): void => {
        const role = req.businessContext?.role;

        if (!role) {
            res.status(403).json({
                message: "Business access required",
            });
            return;
        }

        if (!allowedRoles.includes(role)) {
            res.status(403).json({
                message: "Insufficient permissions",
            });
            return;
        }

        next();
    };
};
