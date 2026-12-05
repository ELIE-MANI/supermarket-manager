import { Router, Response } from "express";

import {
    authenticate,
    AuthenticatedRequest,
} from "../middleware/authenticate";

import { AuthService } from "../services/auth.service";

const router = Router();

router.get(
    "/",
    authenticate,
    async (
        req: AuthenticatedRequest,
        res: Response
    ): Promise<void> => {
        try {
            if (!req.auth) {
                res.status(401).json({
                    message: "Authentication required",
                });

                return;
            }

            const context =
                await AuthService.getUserContext(
                    req.auth.userId
                );

            res.status(200).json({
                message: "Authenticated successfully",
                userId: req.auth.userId,
                sessionId: req.auth.sessionId,
                ...context,
            });
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "USER_UNAVAILABLE"
            ) {
                res.status(401).json({
                    message: "User account is unavailable",
                    code: "USER_UNAVAILABLE",
                });

                return;
            }

            console.error(
                "Failed to retrieve authenticated user context:",
                error instanceof Error
                    ? error.name
                    : "Unknown error"
            );

            res.status(500).json({
                message: "Unable to retrieve user context",
            });
        }
    }
);

export default router;