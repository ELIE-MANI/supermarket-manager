import "reflect-metadata";
import "dotenv/config";

import path from "node:path";

import { DataSource } from "typeorm";

import { Category } from "../entities/Category";
import { Product } from "../entities/Product";
import { PurchaseItem } from "../entities/PurchaseItem";
import { Purchase } from "../entities/Purchase";
import { StockMovement } from "../entities/StockMovement";
import { SaleItem } from "../entities/SaleItem";
import { Sale } from "../entities/Sale";
import { CustomerPayment } from "../entities/CustomerPayment";
import { Customer } from "../entities/Customer";
import { Expense } from "../entities/Expense";
import { Loan } from "../entities/Loan";
import { LoanPayment } from "../entities/LoanPayment";
import { Business } from "../entities/Business";
import { User } from "../entities/User";
import { BusinessMembership } from "../entities/BusinessMembership";
import { AuthSession } from "../entities/AuthSession";
import { AuthChallenge } from "../entities/AuthChallenge";
import { AuthRefreshTokenHistory } from "../entities/AuthRefreshTokenHistory";

const isProduction =
    process.env.NODE_ENV === "production";

const isTest =
    process.env.NODE_ENV === "test";

const databaseUrl = process.env.DATABASE_URL;

// Protect the production database from tests
if (
    isTest &&
    (
        process.env.DB_NAME !== "supermarket_manager_test" ||
        databaseUrl
    )
) {
    throw new Error(
        "Database safety violation: tests must use supermarket_manager_test."
    );
}

// Require an explicit production database
if (isProduction && !databaseUrl) {
    throw new Error(
        "DATABASE_URL is required in production."
    );
}

const connectionOptions = isProduction
    ? {
        url: databaseUrl,
    }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    };

export const AppDataSource = new DataSource({
    type: "postgres",

    ...connectionOptions,

    entities: [
        Category,
        Product,
        Purchase,
        PurchaseItem,
        StockMovement,
        SaleItem,
        Sale,
        CustomerPayment,
        Customer,
        Expense,
        Loan,
        LoanPayment,
        Business,
        User,
        BusinessMembership,
        AuthSession,
        AuthChallenge,
        AuthRefreshTokenHistory,
    ],

    migrations: [
        path.join(
            __dirname,
            "../migrations/*.js"
        ),
    ],

    synchronize: false,

    migrationsRun: false,

    logging: false,
});