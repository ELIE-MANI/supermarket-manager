import { Request, Response, NextFunction } from "express";

import { isValidUuid } from "../utils/validation";

export function validateBodyUuid(
    fieldName: string,
    options: {
        required?: boolean;
    } = {}
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        const value = req.body?.[fieldName];

        if (!value) {
            if (options.required) {
                return res.status(400).json({
                    message: `${fieldName} is required`,
                });
            }

            return next();
        }

        if (
            typeof value !== "string" ||
            !isValidUuid(value)
        ) {
            return res.status(400).json({
                message: `${fieldName} must be a valid UUID`,
            });
        }

        next();
    };
}