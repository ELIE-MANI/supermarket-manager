
import "reflect-metadata";

import app from "./app";
import { AppDataSource } from "./config/database";

const PORT = Number(process.env.PORT) || 5000;

AppDataSource.initialize()
    .then(() => {
        console.log("Database connection established successfully");

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);

            if (process.env.NODE_ENV !== "production") {
                console.log(
                    `Swagger documentation: http://localhost:${PORT}/api-docs`
                );
            }
        });
    })
    .catch((error: unknown) => {
        console.error(
            "Error during database connection initialization",
            error
        );

        process.exit(1);
    });
