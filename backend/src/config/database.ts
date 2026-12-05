import "reflect-metadata";
import "dotenv/config";
import {DataSource} from "typeorm";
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

if (
    process.env.NODE_ENV === "test" &&
    process.env.DB_NAME !== "supermarket_manager_test"
) {
    throw new Error(
        "Database safety violation: tests must use supermarket_manager_test."
    );
}

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    
    entities:[Category,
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
    migrations: ["dist/migrations/*.js"],

    synchronize: false,
    logging: false,
});