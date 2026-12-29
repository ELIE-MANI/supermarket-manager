import {
    createHash,
    createHmac,
    randomBytes,
    randomInt,
    timingSafeEqual,
} from "node:crypto";

function readPositiveInteger(
    name: string,
    fallback: number
): number {
    const value = Number(process.env[name] ?? fallback);

    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`Invalid configuration: ${name}`);
    }

    return value;
}

export const AUTH_CONFIG = {
    accessTokenExpiresIn: 900,

    refreshTokenExpiresDays: readPositiveInteger(
        "REFRESH_TOKEN_EXPIRES_DAYS",
        7
    ),

    sessionIdleTimeoutHours: readPositiveInteger(
        "SESSION_IDLE_TIMEOUT_HOURS",
        12
    ),
    sessionActivityUpdateMinutes: readPositiveInteger(
    "SESSION_ACTIVITY_UPDATE_MINUTES",
    5
    ),
    refreshTokenReuseGraceSeconds: readPositiveInteger(
    "REFRESH_TOKEN_REUSE_GRACE_SECONDS",
    5
),

    otpExpiresMinutes: readPositiveInteger(
        "OTP_EXPIRES_MINUTES",
        5
    ),

    otpMaxAttempts: readPositiveInteger(
        "OTP_MAX_ATTEMPTS",
        5
    ),

    otpResendCooldownSeconds: readPositiveInteger(
        "OTP_RESEND_COOLDOWN_SECONDS",
        60
    ),

    otpMaxResends: readPositiveInteger(
        "OTP_MAX_RESENDS",
        3
    ),
    otpChallengeMaxMinutes: readPositiveInteger(
    "OTP_CHALLENGE_MAX_MINUTES",
    20
),
};

export function generateRefreshToken(): string {
    return randomBytes(64).toString("hex");
}

export function hashRefreshToken(token: string): string {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}

export function generateOTP(): string {
    return randomInt(0, 1_000_000)
        .toString()
        .padStart(6, "0");
}

export function hashOTP(
    challengeId: string,
    otp: string
): string {
    const secret = process.env.OTP_HASH_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "OTP_HASH_SECRET is not configured securely"
        );
    }

    return createHmac("sha256", secret)
        .update(`${challengeId}:${otp}`)
        .digest("hex");
}

export function verifyOTP(
    challengeId: string,
    otp: string,
    storedHash: string
): boolean {
    const expectedHash = Buffer.from(
        hashOTP(challengeId, otp),
        "hex"
    );

    const actualHash = Buffer.from(storedHash, "hex");

    if (expectedHash.length !== actualHash.length) {
        return false;
    }

    return timingSafeEqual(expectedHash, actualHash);
}

export function getRefreshTokenExpiry(): Date {
    return new Date(
        Date.now() +
        AUTH_CONFIG.refreshTokenExpiresDays *
        24 * 60 * 60 * 1000
    );
}

export function getOTPExpiry(): Date {
    return new Date(
        Date.now() +
        AUTH_CONFIG.otpExpiresMinutes * 60 * 1000
    );
}

export function isSessionIdle(
    lastActivityAt: Date
): boolean {
    const idleTimeout =
        AUTH_CONFIG.sessionIdleTimeoutHours *
        60 * 60 * 1000;

    return (
        Date.now() - lastActivityAt.getTime() >=
        idleTimeout
    );
}