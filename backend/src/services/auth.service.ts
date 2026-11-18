import argon2 from "argon2";
import jwt from "jsonwebtoken";

import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { BusinessMembership } from "../entities/BusinessMembership";

const userRepository = () => AppDataSource.getRepository(User);
const membershipRepository = () =>
    AppDataSource.getRepository(BusinessMembership);

export class AuthService {
    static async login(email: string, password: string) {
        const normalizedEmail = email.trim().toLowerCase();

        const user = await userRepository()
            .createQueryBuilder("user")
            .addSelect("user.passwordHash")
            .where("LOWER(user.email) = :email", {
                email: normalizedEmail,
            })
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

        const memberships = await membershipRepository().find({
            where: {
                userId: user.id,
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

        const secret = process.env.JWT_ACCESS_SECRET;

        if (!secret || secret.length < 32) {
            throw new Error("JWT_ACCESS_SECRET is not configured securely");
        }

        const accessToken = jwt.sign(
            { sub: user.id },
            secret,
            { expiresIn: "15m", algorithm: "HS256" }
        );

        return {
            accessToken,
            tokenType: "Bearer",
            expiresIn: 900,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
            businesses: activeMemberships.map((membership) => ({
                id: membership.business.id,
                name: membership.business.name,
                role: membership.role,
            })),
        };
    }
}
