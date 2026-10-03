import { Request, Response, NextFunction } from "express";

import { isValidUuid } from "../utils/validation";

export function validateUuidParam(
    paramName: string
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        const value = req.params[paramName];
        const uuidValue = Array.isArray(value) ? value[0] : value;

        if (!uuidValue || !isValidUuid(uuidValue)) {
            return res.status(400).json({
                message: `${paramName} must be a valid UUID`,
            });
        }

        next();
    };
}