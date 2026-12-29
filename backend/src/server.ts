import "reflect-metadata";
import "dotenv/config";

import app from "./app";
import { AppDataSource } from "./config/database";

const PORT = Number(process.env.PORT) || 5000;

const isProduction =
    process.env.NODE_ENV === "production";

if (isProduction) {
    const requiredVariables = [
        "DATABASE_URL",
        "FRONTEND_URL",
        "JWT_ACCESS_SECRET",
        "OTP_HASH_SECRET",
        "RESEND_API_KEY",
        "EMAIL_FROM",
    ];

    const missingVariables =
        requiredVariables.filter(
            (name) => !process.env[name]?.trim()
        );

    if (missingVariables.length > 0) {
        console.error(
            "Missing required environment variables:",
            missingVariables.join(", ")
        );

        process.exit(1);
    }
}

AppDataSource.initialize()
    .then(() => {
        console.log(
            "Database connection established successfully"
        );

        app.listen(PORT, "0.0.0.0", () => {
            console.log(
                `Server is running on port ${PORT}`
            );

            console.log(
                `Environment: ${
                    process.env.NODE_ENV ?? "development"
                }`
            );

            if (!isProduction) {
                console.log(
                    `Swagger documentation: http://localhost:${PORT}/api-docs`
                );
            }
        });
    })
    .catch((error: unknown) => {
        console.error(
            "Database connection initialization failed",
            error instanceof Error
                ? error.name
                : "Unknown error"
        );

        process.exit(1);
    });