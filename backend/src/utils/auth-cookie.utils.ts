import { CookieOptions, Response } from "express";

export const REFRESH_COOKIE_NAME = "refresh_token";

function getCookieOptions(): CookieOptions {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
    };
}

export function setRefreshTokenCookie(
    res: Response,
    refreshToken: string,
    expiresAt: Date
): void {
    res.cookie(
        REFRESH_COOKIE_NAME,
        refreshToken,
        {
            ...getCookieOptions(),
            expires: expiresAt,
        }
    );
}

export function clearRefreshTokenCookie(
    res: Response
): void {
    res.clearCookie(
        REFRESH_COOKIE_NAME,
        getCookieOptions()
    );
}