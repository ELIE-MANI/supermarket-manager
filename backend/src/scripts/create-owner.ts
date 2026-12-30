import "reflect-metadata";
import "dotenv/config";

import * as argon2 from "argon2";
import { validate as isUuid } from "uuid";

import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { Business } from "../entities/Business";

import {
    BusinessMembership,
    BusinessRole,
} from "../entities/BusinessMembership";

async function createOwner(): Promise<void> {
    const name = process.env.OWNER_NAME?.trim();

    const email = process.env.OWNER_EMAIL
        ?.trim()
        .toLowerCase();

    const password = process.env.OWNER_PASSWORD;

    const businessId = process.env.OWNER_BUSINESS_ID;

    const expectedDatabase =
        process.env.EXPECTED_DATABASE_NAME;

    // 1. Validate required variables.
    if (
        !name ||
        !email ||
        !password ||
        !businessId ||
        !expectedDatabase
    ) {
        throw new Error(
            "Missing required owner provisioning variables."
        );
    }

    // 2. Validate account details.
    if (
        name.length > 150 ||
        email.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw new Error("Invalid owner name or email.");
    }

    if (password.length < 12 || password.length > 1024) {
        throw new Error(
            "Password must contain between 12 and 1024 characters."
        );
    }

    if (!isUuid(businessId)) {
        throw new Error("Invalid business ID.");
    }

    // 3. Protect the original local database.
    if (
        process.env.NODE_ENV !== "production" &&
        process.env.DB_NAME !==
            "supermarket_manager_staging"
    ) {
        throw new Error(
            "Local provisioning is restricted to the staging database."
        );
    }

    // 4. Connect to the database.
    await AppDataSource.initialize();

    const [database] = await AppDataSource.query(
        "SELECT current_database() AS name"
    );

    if (database.name !== expectedDatabase) {
        throw new Error(
            "Connected database does not match the expected database."
        );
    }

    console.log(
        `Connected to database: ${database.name}`
    );

    // 5. Create the account and membership atomically.
    await AppDataSource.transaction(async (manager) => {
        const userRepository =
            manager.getRepository(User);

        const businessRepository =
            manager.getRepository(Business);

        const membershipRepository =
            manager.getRepository(BusinessMembership);

        const business = await businessRepository.findOne({
            where: {
                id: businessId,
            },
        });

        if (!business || business.status !== "ACTIVE") {
            throw new Error("Active business not found.");
        }

        const existingUser = await userRepository.findOne({
            where: {
                email,
            },
        });

        if (existingUser) {
            throw new Error(
                "A user with this email already exists."
            );
        }

        // 6. Securely hash the password.
        const passwordHash = await argon2.hash(
            password,
            {
                type: argon2.argon2id,
            }
        );

        // 7. Create the user.
        const user = userRepository.create({
            name,
            email,
            passwordHash,
            isActive: true,
        });

        const savedUser =
            await userRepository.save(user);

        // 8. Assign the OWNER role.
        const membership = membershipRepository.create({
            userId: savedUser.id,
            businessId: business.id,
            role: BusinessRole.OWNER,
            isActive: true,
        });

        await membershipRepository.save(membership);
    });

    console.log("Owner account created successfully.");
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Role: ${BusinessRole.OWNER}`);
}

createOwner()
    .catch((error: unknown) => {
        console.error(
            "Owner provisioning failed:",
            error instanceof Error
                ? error.name
                : "Unknown error"
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    });