import "reflect-metadata";
import "dotenv/config";
import {DataSource} from "typeorm";
import { Category } from "../entities/Category";    

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    
    entities:[Category],
    migrations: ["dist/migrations/*.js"],

    synchronize: false,
    logging: false,
});