import argon2 from "argon2";
import { randomUUID } from "node:crypto";
import { EntityManager, IsNull } from "typeorm";

import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { AuthChallenge } from "../entities/AuthChallenge";
import { BusinessMembership } from "../entities/BusinessMembership";

import { EmailService } from "./email.service";
import { SessionService } from "./session.service";

import {
    AUTH_CONFIG,
    generateOTP,
    hashOTP,
    verifyOTP,
    getOTPExpiry,
} from "../utils/auth.utils";

export class AuthService {
    static async getUserContext(
        userId: string,
        manager: EntityManager = AppDataSource.manager
    ) {
        const user = await manager
            .getRepository(User)
            .findOneBy({
                id: userId,
                isActive: true,
            });

        if (!user) {
            throw new Error("USER_UNAVAILABLE");
        }

        const memberships = await manager
            .getRepository(BusinessMembership)
            .find({
                where: {
                    userId,
                    isActive: true,
                },
                relations: {
                    business: true,
                },
            });

        const activeMemberships = memberships.filter(
            (membership) =>
                membership.business.status === "ACTIVE"
        );

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },

            businesses: activeMemberships.map(
                (membership) => ({
                    id: membership.business.id,
                    name: membership.business.name,
                    role: membership.role,
                })
            ),
        };
    }

    static async login(
        email: string,
        password: string
    ) {
        const normalizedEmail = email
            .trim()
            .toLowerCase();

        const user = await AppDataSource
            .getRepository(User)
            .createQueryBuilder("user")
            .addSelect("user.passwordHash")
            .where(
                "LOWER(user.email) = :email",
                { email: normalizedEmail }
            )
            .getOne();

        if (!user || !user.isActive) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const validPassword = await argon2.verify(
            user.passwordHash,
            password
        );

        if (!validPassword) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const challengeId = randomUUID();
        const otp = generateOTP();

        const challenge =
            await AppDataSource.transaction(
                async (manager) => {
                    const lockedUser = await manager
                        .getRepository(User)
                        .createQueryBuilder("user")
                        .where("user.id = :id", {
                            id: user.id,
                        })
                        .setLock("pessimistic_write")
                        .getOne();

                    if (
                        !lockedUser ||
                        !lockedUser.isActive
                    ) {
                        throw new Error(
                            "INVALID_CREDENTIALS"
                        );
                    }

                    const repository =
                        manager.getRepository(
                            AuthChallenge
                        );

                    const latestChallenge =
                        await repository.findOne({
                            where: {
                                userId: user.id,
                            },
                            order: {
                                createdAt: "DESC",
                            },
                        });

                    if (latestChallenge) {
                        const elapsed =
                            Date.now() -
                            latestChallenge.lastSentAt
                                .getTime();

                        if (
                            elapsed <
                            AUTH_CONFIG
                                .otpResendCooldownSeconds *
                                1000
                        ) {
                            throw new Error(
                                "OTP_COOLDOWN"
                            );
                        }
                    }

                    // Invalidate previous challenges
                    await repository.update(
                        {
                            userId: user.id,
                            consumedAt: IsNull(),
                        },
                        {
                            consumedAt: new Date(),
                        }
                    );

                    const newChallenge =
                        repository.create({
                            id: challengeId,
                            userId: user.id,
                            otpHash: hashOTP(
                                challengeId,
                                otp
                            ),
                            expiresAt: getOTPExpiry(),
                            attempts: 0,
                            resendCount: 0,
                            consumedAt: null,
                            lastSentAt: new Date(),
                        });

                    return repository.save(
                        newChallenge
                    );
                }
            );

        try {
            await EmailService.sendVerificationCode(
                user.email,
                otp
            );
        } catch (error) {
            await AppDataSource
                .getRepository(AuthChallenge)
                .update(
                    { id: challenge.id },
                    { consumedAt: new Date() }
                );

            throw error;
        }

        return {
            requiresOTP: true,
            challengeId: challenge.id,
            expiresIn:
                AUTH_CONFIG.otpExpiresMinutes * 60,
            resendAfter:
                AUTH_CONFIG.otpResendCooldownSeconds,
            message:
                "Verification code sent to your email",
        };
    }

    static async verifyLoginOTP(
        challengeId: string,
        otp: string,
        userAgent?: string
    ) {
        if (!/^\d{6}$/.test(otp)) {
            throw new Error("INVALID_OTP");
        }

        const result =
            await AppDataSource.transaction(
                async (manager) => {
                    const repository =
                        manager.getRepository(
                            AuthChallenge
                        );

                    const challenge = await repository
                        .createQueryBuilder("challenge")
                        .addSelect("challenge.otpHash")
                        .where(
                            "challenge.id = :challengeId",
                            { challengeId }
                        )
                        .setLock("pessimistic_write")
                        .getOne();

                    if (
                        !challenge ||
                        challenge.consumedAt
                    ) {
                        return {
                            error: "INVALID_CHALLENGE",
                        } as const;
                    }

                const now = Date.now();

                const challengeDeadline =
                    challenge.createdAt.getTime() +
                    AUTH_CONFIG.otpChallengeMaxMinutes *
                        60 * 1000;

                if (now >= challengeDeadline) {
                    challenge.consumedAt = new Date();

                    await repository.save(challenge);

                    return {
                        error: "CHALLENGE_EXPIRED",
                    } as const;
                }

                if (challenge.expiresAt.getTime() <= now) {
                    return {
                        error: "OTP_EXPIRED",
                    } as const;
                }
                    if (
                        challenge.attempts >=
                        AUTH_CONFIG.otpMaxAttempts
                    ) {
                        return {
                            error: "OTP_ATTEMPTS_EXCEEDED",
                        } as const;
                    }

                    const validOTP = verifyOTP(
                        challenge.id,
                        otp,
                        challenge.otpHash
                    );

                    if (!validOTP) {
                        challenge.attempts += 1;

                        if (
                            challenge.attempts >=
                            AUTH_CONFIG.otpMaxAttempts
                        ) {
                            challenge.consumedAt =
                                new Date();
                        }

                        await repository.save(
                            challenge
                        );

                        return {
                            error:
                                challenge.consumedAt
                                    ? "OTP_ATTEMPTS_EXCEEDED"
                                    : "INVALID_OTP",
                        } as const;
                    }

                    const context =
                        await this.getUserContext(
                            challenge.userId,
                            manager
                        );

                    challenge.consumedAt =
                        new Date();

                    await repository.save(challenge);


                    const session =
                        await SessionService
                            .createSession(
                                challenge.userId,
                                userAgent,
                                manager
                            );

                    return {
                        data: {
                            ...session,
                            ...context,
                        },
                    } as const;
                }
            );

        if ("error" in result) {
            throw new Error(result.error);
        }

        return result.data;

    }
    static async resendOTP(challengeId: string) {
    const otp = generateOTP();

    const result = await AppDataSource.transaction(
        async (manager) => {
            const repository =
                manager.getRepository(AuthChallenge);

            const challenge = await repository
                .createQueryBuilder("challenge")
                .where(
                    "challenge.id = :challengeId",
                    { challengeId }
                )
                .setLock("pessimistic_write")
                .getOne();

            if (!challenge || challenge.consumedAt) {
                throw new Error("INVALID_CHALLENGE");
            }

            const now = Date.now();

            const challengeDeadline =
                challenge.createdAt.getTime() +
                AUTH_CONFIG.otpChallengeMaxMinutes *
                    60 * 1000;

            if (now >= challengeDeadline) {
                throw new Error("CHALLENGE_EXPIRED");
            }

            if (
                challenge.attempts >=
                AUTH_CONFIG.otpMaxAttempts
            ) {
                throw new Error(
                    "OTP_ATTEMPTS_EXCEEDED"
                );
            }

            if (
                challenge.resendCount >=
                AUTH_CONFIG.otpMaxResends
            ) {
                throw new Error(
                    "OTP_RESEND_LIMIT_EXCEEDED"
                );
            }

            const elapsed =
                now - challenge.lastSentAt.getTime();

            if (
                elapsed <
                AUTH_CONFIG.otpResendCooldownSeconds *
                    1000
            ) {
                throw new Error("OTP_COOLDOWN");
            }

            const user = await manager
                .getRepository(User)
                .findOneBy({
                    id: challenge.userId,
                    isActive: true,
                });

            if (!user) {
                throw new Error("USER_UNAVAILABLE");
            }

            challenge.otpHash = hashOTP(
                challenge.id,
                otp
            );

            challenge.expiresAt = new Date(
                Math.min(
                    getOTPExpiry().getTime(),
                    challengeDeadline
                )
            );

            challenge.resendCount += 1;
            challenge.lastSentAt = new Date();

            await repository.save(challenge);

            return {
                email: user.email,
                challengeId: challenge.id,
                expiresAt: challenge.expiresAt,
                resendCount: challenge.resendCount,
            };
        }
    );

    await EmailService.sendVerificationCode(
        result.email,
        otp
    );

    return {
        requiresOTP: true,
        challengeId: result.challengeId,

        expiresIn: Math.max(
            0,
            Math.ceil(
                (result.expiresAt.getTime() -
                    Date.now()) / 1000
            )
        ),

        resendAfter:
            AUTH_CONFIG.otpResendCooldownSeconds,

        remainingResends:
            AUTH_CONFIG.otpMaxResends -
            result.resendCount,

        message:
            "A new verification code has been sent",
    };
}

    static async refresh(refreshToken: string) {
        return SessionService.refreshSession(
            refreshToken
        );
    }

    static async logout(
        sessionId: string,
        userId: string
    ): Promise<void> {
        await SessionService.revokeSession(
            sessionId,
            userId
        );
    }

    static async logoutAll(
        userId: string
    ): Promise<void> {
        await SessionService.revokeAllSessions(
            userId
        );
    }
}
