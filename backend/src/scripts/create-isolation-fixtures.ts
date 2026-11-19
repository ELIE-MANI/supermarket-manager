
import "dotenv/config";
import argon2 from "argon2";

import { AppDataSource } from "../config/database";

import {
    Business,
    BusinessStatus,
    BusinessType,
} from "../entities/Business";

import { User } from "../entities/User";

import {
    BusinessMembership,
    BusinessRole,
} from "../entities/BusinessMembership";

const TEST_DATABASE = "supermarket_manager_test";

const BUSINESS_A_ID =
    "c5fdbdb2-84e8-4f31-a3c5-8469f7444a10";

const BUSINESS_B_ID =
    "e45c8bd0-53d1-4fd2-a69e-38f1a32cb701";

const OWNER_B_EMAIL =
    "isolation.owner.b@example.test";

const OWNER_B_NAME = "Isolation Test Owner B";

async function main(): Promise<void> {
    if (process.env.DB_NAME !== TEST_DATABASE) {
        throw new Error(
            `Refusing to run: DB_NAME must be ${TEST_DATABASE}`
        );
    }

    const password =
        process.env.ISOLATION_OWNER_B_PASSWORD;

    if (!password || password.length < 12) {
        throw new Error(
            "Set ISOLATION_OWNER_B_PASSWORD " +
            "to a password of at least 12 characters."
        );
    }

    await AppDataSource.initialize();

    try {
        const databaseResult = await AppDataSource.query(
            "SELECT current_database() AS name"
        );

        if (databaseResult[0]?.name !== TEST_DATABASE) {
            throw new Error(
                "Connected to the wrong database. Aborting."
            );
        }

        await AppDataSource.transaction(async (manager) => {
            const businessRepo =
                manager.getRepository(Business);

            const userRepo =
                manager.getRepository(User);

            const membershipRepo =
                manager.getRepository(BusinessMembership);

            // Confirm the original business exists.
            const businessA = await businessRepo.findOneBy({
                id: BUSINESS_A_ID,
            });

            if (!businessA) {
                throw new Error(
                    "Business A was not found. Aborting."
                );
            }

            // ------------------------------------------
            // CREATE OR REUSE BUSINESS B
            // ------------------------------------------

            let businessB = await businessRepo.findOneBy({
                id: BUSINESS_B_ID,
            });

            if (!businessB) {
                businessB = businessRepo.create({
                    id: BUSINESS_B_ID,
                    name: "Isolation Test Store",
                    businessType:
                        BusinessType.GENERAL_RETAIL,
                    status: BusinessStatus.ACTIVE,
                    currency: "RWF",
                });

                businessB = await businessRepo.save(
                    businessB
                );

                console.log("Created Business B.");
            } else {
                if (
                    businessB.name !== "Isolation Test Store"
                ) {
                    throw new Error(
                        "Business B ID belongs to an unexpected business."
                    );
                }

                console.log("Reusing Business B.");
            }

            // ------------------------------------------
            // CREATE OR REUSE OWNER B
            // ------------------------------------------

            let ownerB = await userRepo
                .createQueryBuilder("user")
                .where("LOWER(user.email) = :email", {
                    email: OWNER_B_EMAIL,
                })
                .getOne();

            if (!ownerB) {
                const passwordHash = await argon2.hash(
                    password,
                    {
                        type: argon2.argon2id,
                    }
                );

                ownerB = userRepo.create({
                    name: OWNER_B_NAME,
                    email: OWNER_B_EMAIL,
                    passwordHash,
                    isActive: true,
                });

                ownerB = await userRepo.save(ownerB);

                console.log("Created Owner B.");
            } else {
                if (ownerB.name !== OWNER_B_NAME) {
                    throw new Error(
                        "Test owner email belongs to an unexpected user."
                    );
                }

                if (!ownerB.isActive) {
                    throw new Error(
                        "Existing Owner B is inactive."
                    );
                }

                console.log("Reusing Owner B.");
            }

            // ------------------------------------------
            // ENSURE OWNER B HAS NO ACCESS TO BUSINESS A
            // ------------------------------------------

            const membershipInA =
                await membershipRepo.findOneBy({
                    userId: ownerB.id,
                    businessId: BUSINESS_A_ID,
                });

            if (membershipInA) {
                throw new Error(
                    "Owner B already has a membership in Business A."
                );
            }

            // ------------------------------------------
            // CREATE OR VERIFY BUSINESS B MEMBERSHIP
            // ------------------------------------------

            const existingMembership =
                await membershipRepo.findOneBy({
                    userId: ownerB.id,
                    businessId: businessB.id,
                });

            if (!existingMembership) {
                await membershipRepo.save(
                    membershipRepo.create({
                        userId: ownerB.id,
                        businessId: businessB.id,
                        role: BusinessRole.OWNER,
                        isActive: true,
                    })
                );

                console.log(
                    "Created Owner B membership."
                );
            } else if (
                existingMembership.role !==
                    BusinessRole.OWNER ||
                !existingMembership.isActive
            ) {
                throw new Error(
                    "Owner B membership has an unexpected role or status."
                );
            }

            // ------------------------------------------
            // ENSURE BUSINESS A OWNER CANNOT ACCESS B
            // ------------------------------------------

            const membershipsInB =
                await membershipRepo.find({
                    where: {
                        businessId: businessB.id,
                    },
                });

            if (
                membershipsInB.some(
                    (membership) =>
                        membership.userId !== ownerB.id
                )
            ) {
                throw new Error(
                    "Business B contains an unexpected membership."
                );
            }

            console.log("\nIsolation fixtures ready.");
            console.log("Business A:", businessA.id);
            console.log("Business B:", businessB.id);
            console.log("Owner B email:", ownerB.email);
        });
    } finally {
        await AppDataSource.destroy();
    }
}

main().catch((error: unknown) => {
    console.error(
        "Fixture setup failed:",
        error instanceof Error
            ? error.message
            : "Unknown error"
    );

    process.exitCode = 1;
});
