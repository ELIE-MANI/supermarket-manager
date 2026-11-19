
import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.3",
        info: {
            title: "Supermarket Manager API",
            version: "1.0.0",
            description:
                "Multi-tenant supermarket management API with JWT authentication and role-based access control (OWNER, MANAGER, CASHIER).",
        },
        servers: [
            {
                url: "http://localhost:5000",
                description: "Local development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "JWT obtained from the login endpoint.",
                },
                businessId: {
                    type: "apiKey",
                    in: "header",
                    name: "X-Business-Id",
                    description:
                        "UUID of the active business to which the authenticated user belongs.",
                },
            },
        },
        security: [
            {
                bearerAuth: [],
                businessId: [],
            },
        ],
        tags: [
            { name: "Authentication" },
            { name: "Business Context" },
            { name: "Categories" },
            { name: "Products" },
            { name: "Purchases" },
            { name: "Sales" },
            { name: "Customers" },
            { name: "Expenses" },
            { name: "Loans" },
            { name: "Stock" },
            { name: "Dashboard" },
            { name: "Cash Flow" },
            { name: "Reports" },
        ],
    },

   apis: [
    "./src/docs/*.ts",
    "./src/routes/*.ts",
],
};

export const swaggerSpec = swaggerJsdoc(options);
