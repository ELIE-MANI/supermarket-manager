import {
    Request,
    Response,
    NextFunction,
} from "express";

import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: {
        message: "Too many login requests. Please try again later.",
        code: "RATE_LIMIT_EXCEEDED",
    },
});

export const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: {
        message: "Too many verification requests",
        code: "RATE_LIMIT_EXCEEDED",
    },
});

export const refreshLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: {
        message: "Too many session refresh requests",
        code: "RATE_LIMIT_EXCEEDED",
    },
});

export function requireTrustedOrigin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const trustedOrigin =
        process.env.FRONTEND_URL ??
        "http://localhost:5173";

    const origin = req.get("origin");

    if (origin !== trustedOrigin) {
        res.status(403).json({
            message: "Untrusted request origin",
            code: "INVALID_ORIGIN",
        });
        return;
    }

    next();
}