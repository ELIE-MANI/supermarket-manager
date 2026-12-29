import { Request, Response } from "express";
import { validate as isUUID } from "uuid";


import { AuthService } from "../services/auth.service";

import {
    AuthenticatedRequest,
} from "../middleware/authenticate";

import {
    REFRESH_COOKIE_NAME,
    setRefreshTokenCookie,
    clearRefreshTokenCookie,
} from "../utils/auth-cookie.utils";

export class AuthController {
    private static handleError(
        error: unknown,
        res: Response
    ): void {
        const code =
            error instanceof Error
                ? error.message
                : "UNKNOWN_ERROR";

        const errors: Record<
            string,
            { status: number; message: string }
        > = {
            INVALID_CREDENTIALS: {
                status: 401,
                message: "Invalid email or password",
            },
            INVALID_OTP: {
                status: 400,
                message: "Invalid verification code",
            },
            INVALID_CHALLENGE: {
                status: 400,
                message: "Invalid authentication challenge",
            },
            OTP_EXPIRED: {
                status: 400,
                message: "Verification code has expired",
            },
            OTP_ATTEMPTS_EXCEEDED: {
                status: 429,
                message: "Too many verification attempts. Please log in again.",
            },
            OTP_COOLDOWN: {
                status: 429,
                message: "Please wait before requesting another code",
            },
            INVALID_REFRESH_TOKEN: {
                status: 401,
                message: "Session expired or invalid",
            },
            USER_UNAVAILABLE: {
                status: 401,
                message: "User account is unavailable",
            },
            EMAIL_DELIVERY_FAILED: {
                status: 503,
                message: "Unable to send verification email",
            },
            OTP_RESEND_LIMIT_EXCEEDED: {
                status: 429,
                message:
                    "Maximum resend attempts reached. Please log in again.",
            },

            CHALLENGE_EXPIRED: {
                status: 400,
                message:
                    "Authentication challenge expired. Please log in again.",
            },
            REFRESH_ALREADY_ROTATED: {
                status: 409,
                message: "Session refresh already completed",
            },

            REFRESH_TOKEN_REUSED: {
                status: 401,
                message:
                    "Session revoked for security reasons. Please log in again.",
            },
        };

        const knownError = errors[code];

        if (knownError) {
            res.status(knownError.status).json({
                message: knownError.message,
                code,
            });
            return;
        }

        console.error(
            "Authentication operation failed:",
            error instanceof Error
                ? error.name
                : "Unknown error"
        );

        res.status(500).json({
            message: "Authentication operation failed",
        });
    }

    static async login(
        req: Request,
        res: Response
    ): Promise<void> {
        try {
            const { email, password } = req.body ?? {};

            if (
                typeof email !== "string" ||
                typeof password !== "string" ||
                !email.trim() ||
                !password ||
                email.length > 255 ||
                password.length > 1024
            ) {
                res.status(400).json({
                    message: "Email and password are required",
                });
                return;
            }

            const result = await AuthService.login(
                email,
                password
            );

            res.status(200).json(result);
        } catch (error) {
            AuthController.handleError(error, res);
        }
    }

    static async verifyOTP(
        req: Request,
        res: Response
    ): Promise<void> {
        try {
            const { challengeId, otp } = req.body ?? {};

            if (
                typeof challengeId !== "string" ||
                !isUUID(challengeId) ||
                typeof otp !== "string" ||
                !/^\d{6}$/.test(otp)
            ) {
                res.status(400).json({
                    message: "Valid challenge ID and verification code are required",
                });
                return;
            }

            const result =
                await AuthService.verifyLoginOTP(
                    challengeId,
                    otp,
                    req.get("user-agent")
                );

            const {
                refreshToken,
                ...response
            } = result;

            setRefreshTokenCookie(
                res,
                refreshToken,
                result.sessionExpiresAt
            );

            res.status(200).json(response);
        } catch (error) {
            AuthController.handleError(error, res);
        }
    }

    static async resendOTP(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const { challengeId } = req.body ?? {};

        if (
            typeof challengeId !== "string" ||
            !isUUID(challengeId)
        ) {
            res.status(400).json({
                message:
                    "Valid challenge ID is required",
            });

            return;
        }

        const result = await AuthService.resendOTP(
            challengeId
        );

        res.status(200).json(result);
    } catch (error) {
        AuthController.handleError(error, res);
    }
}

    static async refresh(
        req: Request,
        res: Response
    ): Promise<void> {
        try {
            const refreshToken =
                req.cookies?.[REFRESH_COOKIE_NAME];

            if (typeof refreshToken !== "string") {
                res.status(401).json({
                    message: "Refresh token is required",
                    code: "REFRESH_TOKEN_MISSING",
                });
                return;
            }

            const result = await AuthService.refresh(
                refreshToken
            );

            const {
                refreshToken: newRefreshToken,
                ...response
            } = result;

            setRefreshTokenCookie(
                res,
                newRefreshToken,
                result.sessionExpiresAt
            );

            res.status(200).json(response);
      } catch (error) {
    AuthController.handleError(error, res);
        }
    }

    static async logout(
        req: AuthenticatedRequest,
        res: Response
    ): Promise<void> {
        try {
            if (!req.auth) {
                res.status(401).json({
                    message: "Authentication required",
                });
                return;
            }

            await AuthService.logout(
                req.auth.sessionId,
                req.auth.userId
            );

            clearRefreshTokenCookie(res);

            res.status(200).json({
                message: "Logged out successfully",
            });
        } catch (error) {
            AuthController.handleError(error, res);
        }
    }

    static async logoutAll(
        req: AuthenticatedRequest,
        res: Response
    ): Promise<void> {
        try {
            if (!req.auth) {
                res.status(401).json({
                    message: "Authentication required",
                });
                return;
            }

            await AuthService.logoutAll(
                req.auth.userId
            );

            clearRefreshTokenCookie(res);

            res.status(200).json({
                message: "Logged out from all devices",
            });
        } catch (error) {
            AuthController.handleError(error, res);
        }
    }
}