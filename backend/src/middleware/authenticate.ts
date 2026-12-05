import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { validate as isUUID } from "uuid";

import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { SessionService } from "../services/session.service";

export interface AuthenticatedRequest extends Request {
    auth?: {
        userId: string;
        sessionId: string;
    };
}

export async function authenticate(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const header = req.headers.authorization;

        if (!header?.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const token = header.slice(7).trim();
        const secret = process.env.JWT_ACCESS_SECRET;

        if (!secret || secret.length < 32) {
            console.error(
                "JWT_ACCESS_SECRET is not configured"
            );

            res.status(500).json({
                message: "Authentication configuration error",
            });
            return;
        }

        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
        });

        if (
            typeof decoded === "string" ||
            typeof decoded.sub !== "string" ||
            typeof decoded.sid !== "string" ||
            !isUUID(decoded.sub) ||
            !isUUID(decoded.sid)
        ) {
            res.status(401).json({
                message: "Invalid access token",
            });
            return;
        }

        const user = await AppDataSource
            .getRepository(User)
            .findOneBy({
                id: decoded.sub,
                isActive: true,
            });

        if (!user) {
            res.status(401).json({
                message: "User account is inactive or unavailable",
            });
            return;
        }

        const validSession =
            await SessionService.validateSession(
                decoded.sid,
                user.id
            );

        if (!validSession) {
            res.status(401).json({
                message: "Session expired or revoked",
                code: "SESSION_INVALID",
            });
            return;
        }

        req.auth = {
            userId: user.id,
            sessionId: decoded.sid,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({
                message: "Invalid or expired access token",
                code:
                    error instanceof jwt.TokenExpiredError
                        ? "ACCESS_TOKEN_EXPIRED"
                        : "INVALID_ACCESS_TOKEN",
            });
            return;
        }

        console.error("Authentication error:", error);

        res.status(500).json({
            message: "Authentication failed",
        });
    }
}