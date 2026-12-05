import jwt from "jsonwebtoken";
import {
    EntityManager,
    IsNull,
    LessThanOrEqual,
    MoreThan,
} from "typeorm";

import { AppDataSource } from "../config/database";
import { AuthSession } from "../entities/AuthSession";
import { User } from "../entities/User";

import {
    AUTH_CONFIG,
    generateRefreshToken,
    hashRefreshToken,
    getRefreshTokenExpiry,
    isSessionIdle,
} from "../utils/auth.utils";

export class SessionService {
    private static generateAccessToken(
        userId: string,
        sessionId: string
    ): string {
        const secret = process.env.JWT_ACCESS_SECRET;

        if (!secret || secret.length < 32) {
            throw new Error(
                "JWT_ACCESS_SECRET is not configured securely"
            );
        }

        return jwt.sign(
            {
                sub: userId,
                sid: sessionId,
            },
            secret,
            {
                algorithm: "HS256",
                expiresIn: AUTH_CONFIG.accessTokenExpiresIn,
            }
        );
    }

    static async createSession(
        userId: string,
        userAgent?: string,
        manager: EntityManager = AppDataSource.manager
    ) {
        const repository = manager.getRepository(AuthSession);

        const refreshToken = generateRefreshToken();

        const session = repository.create({
            userId,
            refreshTokenHash: hashRefreshToken(refreshToken),
            expiresAt: getRefreshTokenExpiry(),
            lastActivityAt: new Date(),
            revokedAt: null,
            userAgent: userAgent ?? null,
        });

        const savedSession = await repository.save(session);

        const accessToken = this.generateAccessToken(
            userId,
            savedSession.id
        );

        return {
            sessionId: savedSession.id,
            accessToken,
            refreshToken,
            tokenType: "Bearer" as const,
            expiresIn: AUTH_CONFIG.accessTokenExpiresIn,
            sessionExpiresAt: savedSession.expiresAt,
        };
    }

    static async refreshSession(refreshToken: string) {
        if (!/^[a-f0-9]{128}$/.test(refreshToken)) {
            throw new Error("INVALID_REFRESH_TOKEN");
        }

        const tokenHash = hashRefreshToken(refreshToken);

        const result = await AppDataSource.transaction(
            async (manager) => {
                const repository =
                    manager.getRepository(AuthSession);

                const session = await repository
                    .createQueryBuilder("session")
                    .addSelect("session.refreshTokenHash")
                    .where(
                        "session.refreshTokenHash = :tokenHash",
                        { tokenHash }
                    )
                    .setLock("pessimistic_write")
                    .getOne();

                if (!session || session.revokedAt) {
                    return null;
                }

                if (
                    session.expiresAt.getTime() <= Date.now() ||
                    isSessionIdle(session.lastActivityAt)
                ) {
                    session.revokedAt = new Date();

                    await repository.save(session);

                    return null;
                }

                const user = await manager
                    .getRepository(User)
                    .findOneBy({
                        id: session.userId,
                        isActive: true,
                    });

                if (!user) {
                    session.revokedAt = new Date();

                    await repository.save(session);

                    return null;
                }

                const newRefreshToken =
                    generateRefreshToken();

                session.refreshTokenHash =
                    hashRefreshToken(newRefreshToken);

                session.lastActivityAt = new Date();

                await repository.save(session);

                const accessToken =
                    this.generateAccessToken(
                        session.userId,
                        session.id
                    );

                return {
                    sessionId: session.id,
                    accessToken,
                    refreshToken: newRefreshToken,
                    tokenType: "Bearer" as const,
                    expiresIn:
                        AUTH_CONFIG.accessTokenExpiresIn,
                    sessionExpiresAt: session.expiresAt,
                };
            }
        );

        if (!result) {
            throw new Error("INVALID_REFRESH_TOKEN");
        }

        return result;
    }

    static async revokeSession(
        sessionId: string,
        userId: string
    ): Promise<void> {
        await AppDataSource
            .getRepository(AuthSession)
            .update(
                {
                    id: sessionId,
                    userId,
                    revokedAt: IsNull(),
                },
                {
                    revokedAt: new Date(),
                }
            );
    }

    static async revokeAllSessions(
        userId: string
    ): Promise<void> {
        await AppDataSource
            .getRepository(AuthSession)
            .update(
                {
                    userId,
                    revokedAt: IsNull(),
                },
                {
                    revokedAt: new Date(),
                }
            );
    }

  static async validateSession(
    sessionId: string,
    userId: string
): Promise<boolean> {
    const repository =
        AppDataSource.getRepository(AuthSession);

    const session = await repository.findOneBy({
        id: sessionId,
        userId,
        revokedAt: IsNull(),
    });

    if (!session) {
        return false;
    }

    const now = new Date();

    if (session.expiresAt.getTime() <= now.getTime()) {
        return false;
    }

    if (isSessionIdle(session.lastActivityAt)) {
        return false;
    }

    const activityUpdateInterval =
        AUTH_CONFIG.sessionActivityUpdateMinutes *
        60 * 1000;

    const elapsedSinceLastActivity =
        now.getTime() -
        session.lastActivityAt.getTime();

    if (
        elapsedSinceLastActivity >=
        activityUpdateInterval
    ) {
        const activityThreshold = new Date(
            now.getTime() - activityUpdateInterval
        );

        const result = await repository.update(
            {
                id: sessionId,
                userId,
                revokedAt: IsNull(),
                expiresAt: MoreThan(now),
                lastActivityAt: LessThanOrEqual(
                    activityThreshold
                ),
            },
            {
                lastActivityAt: now,
            }
        );

        if (!result.affected) {
            const currentSession =
                await repository.findOneBy({
                    id: sessionId,
                    userId,
                    revokedAt: IsNull(),
                });

            return Boolean(
                currentSession &&
                currentSession.expiresAt.getTime() >
                    Date.now() &&
                !isSessionIdle(
                    currentSession.lastActivityAt
                )
            );
        }
    }

    return true;
}
}