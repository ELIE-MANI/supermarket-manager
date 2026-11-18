
import "dotenv/config";
import argon2 from "argon2";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import {
    BusinessMembership,
    BusinessRole,
} from "../entities/BusinessMembership";
import { Business } from "../entities/Business";

const INITIAL_BUSINESS_ID =
    "c5fdbdb2-84e8-4f31-a3c5-8469f7444a10";

async function main() {
    const name = process.env.INITIAL_OWNER_NAME?.trim();
    const email = process.env.INITIAL_OWNER_EMAIL?.trim().toLowerCase();
    const password = process.env.INITIAL_OWNER_PASSWORD;

    if (!name || !email || !password || password.length < 12) {
        throw new Error(
            "Provide INITIAL_OWNER_NAME, INITIAL_OWNER_EMAIL, " +
            "and INITIAL_OWNER_PASSWORD (at least 12 characters)."
        );
    }

    await AppDataSource.initialize();

    try {
        await AppDataSource.transaction(async (manager) => {
            const businessRepo = manager.getRepository(Business);
            const userRepo = manager.getRepository(User);
            const membershipRepo =
                manager.getRepository(BusinessMembership);

            const business = await businessRepo.findOneBy({
                id: INITIAL_BUSINESS_ID,
            });

            if (!business) {
                throw new Error("Initial business not found.");
            }

            const existingOwner = await membershipRepo.findOne({
                where: {
                    businessId: business.id,
                    role: BusinessRole.OWNER,
                },
            });

            if (existingOwner) {
                throw new Error(
                    "An owner already exists for this business."
                );
            }

            const existingUser = await userRepo
                .createQueryBuilder("user")
                .where("LOWER(user.email) = :email", { email })
                .getOne();

            if (existingUser) {
                throw new Error(
                    "This email is already registered. " +
                    "Use a different email or an account-linking workflow."
                );
            }

            const passwordHash = await argon2.hash(password, {
                type: argon2.argon2id,
            });

            const user = await userRepo.save(
                userRepo.create({
                    name,
                    email,
                    passwordHash,
                    isActive: true,
                })
            );

            await membershipRepo.save(
                membershipRepo.create({
                    userId: user.id,
                    businessId: business.id,
                    role: BusinessRole.OWNER,
                    isActive: true,
                })
            );

            console.log("Initial owner created successfully.");
            console.log("Business:", business.name);
            console.log("Owner email:", user.email);
        });
    } finally {
        await AppDataSource.destroy();
    }
}

main().catch((error) => {
    console.error("Owner setup failed:", error.message);
    process.exitCode = 1;
});
