
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";

export interface AuthenticatedRequest extends Request {
    auth?: {
        userId: string;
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
            console.error("JWT_ACCESS_SECRET is not configured");
            res.status(500).json({
                message: "Authentication configuration error",
            });
            return;
        }

        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
        }) as JwtPayload;

        if (
            typeof decoded.sub !== "string" ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded.sub)
        ) {
            res.status(401).json({
                message: "Invalid access token",
            });
            return;
        }

        const user = await AppDataSource.getRepository(User)
            .findOneBy({ id: decoded.sub, isActive: true });

        if (!user) {
            res.status(401).json({
                message: "User account is inactive or unavailable",
            });
            return;
        }

        req.auth = { userId: user.id };
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({
                message: "Invalid or expired access token",
            });
            return;
        }

        console.error("Authentication error:", error);
        res.status(500).json({
            message: "Authentication failed",
        });
    }
}
