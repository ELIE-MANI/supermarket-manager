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
import {
    AuthRefreshTokenHistory,
} from "../entities/AuthRefreshTokenHistory";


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
            const sessionRepository =
                manager.getRepository(AuthSession);

            const historyRepository =
                manager.getRepository(
                    AuthRefreshTokenHistory
                );

            const session = await sessionRepository
                .createQueryBuilder("session")
                .addSelect("session.refreshTokenHash")
                .where(
                    "session.refreshTokenHash = :tokenHash",
                    { tokenHash }
                )
                .setLock("pessimistic_write")
                .getOne();

            // Check whether this token was previously rotated.
            if (!session) {
                const previousToken =
                    await historyRepository.findOneBy({
                        tokenHash,
                    });

                if (!previousToken) {
                    return {
                        error: "INVALID_REFRESH_TOKEN",
                    } as const;
                }

                const affectedSession =
                    await sessionRepository
                        .createQueryBuilder("session")
                        .where(
                            "session.id = :sessionId",
                            {
                                sessionId:
                                    previousToken.sessionId,
                            }
                        )
                        .setLock("pessimistic_write")
                        .getOne();

                if (
                    !affectedSession ||
                    affectedSession.revokedAt ||
                    affectedSession.expiresAt.getTime() <=
                        Date.now()
                ) {
                    return {
                        error: "INVALID_REFRESH_TOKEN",
                    } as const;
                }

                const elapsedSinceRotation =
                    Date.now() -
                    previousToken.rotatedAt.getTime();

                const gracePeriod =
                    AUTH_CONFIG
                        .refreshTokenReuseGraceSeconds *
                    1000;

                // Reject concurrent duplicate requests
                // without issuing credentials.
                if (elapsedSinceRotation < gracePeriod) {
                    return {
                        error: "REFRESH_ALREADY_ROTATED",
                    } as const;
                }

                // Reuse detected outside the grace period.
                affectedSession.revokedAt = new Date();

                await sessionRepository.save(
                    affectedSession
                );

                return {
                    error: "REFRESH_TOKEN_REUSED",
                } as const;
            }

            if (session.revokedAt) {
                return {
                    error: "INVALID_REFRESH_TOKEN",
                } as const;
            }

            if (
                session.expiresAt.getTime() <= Date.now() ||
                isSessionIdle(session.lastActivityAt)
            ) {
                session.revokedAt = new Date();

                await sessionRepository.save(session);

                return {
                    error: "INVALID_REFRESH_TOKEN",
                } as const;
            }

            const user = await manager
                .getRepository(User)
                .findOneBy({
                    id: session.userId,
                    isActive: true,
                });

            if (!user) {
                session.revokedAt = new Date();

                await sessionRepository.save(session);

                return {
                    error: "INVALID_REFRESH_TOKEN",
                } as const;
            }

            // Preserve the previous token hash.
            const history = historyRepository.create({
                sessionId: session.id,
                tokenHash: session.refreshTokenHash,
                rotatedAt: new Date(),
            });

            await historyRepository.save(history);

            // Generate and store the replacement token.
            const newRefreshToken =
                generateRefreshToken();

            session.refreshTokenHash =
                hashRefreshToken(newRefreshToken);

            session.lastActivityAt = new Date();

            await sessionRepository.save(session);

            const accessToken =
                this.generateAccessToken(
                    session.userId,
                    session.id
                );

            return {
                data: {
                    sessionId: session.id,
                    accessToken,
                    refreshToken: newRefreshToken,
                    tokenType: "Bearer" as const,
                    expiresIn:
                        AUTH_CONFIG.accessTokenExpiresIn,
                    sessionExpiresAt: session.expiresAt,
                },
            } as const;
        }
    );

    if ("error" in result) {
        throw new Error(result.error);
    }

    return result.data;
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