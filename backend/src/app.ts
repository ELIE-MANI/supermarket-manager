import "dotenv/config";

import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import cookieParser from "cookie-parser";
import path from "node:path";

import { swaggerSpec } from "./config/swagger";
import type { ErrorRequestHandler } from "express";

import categoryRoutes from "./routes/category.routes";
import productRoutes from "./routes/product.routes";
import purchaseRoutes from "./routes/purchase.routes";
import saleRoutes from "./routes/sale.routes";
import customerRoutes from "./routes/customer.routes";
import expenseRoutes from "./routes/expense.routes";
import reportRoutes from "./routes/report.routes";
import cashFlowRoutes from "./routes/cash-flow.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import stockRoutes from "./routes/stock.routes";
import loanRoutes from "./routes/loan.routes";
import salesReportRoutes from "./routes/sales-report.routes";
import expenseReportRoutes from "./routes/expense-report.routes";
import profitReportRoutes from "./routes/profit-report.routes";
import stockReportRoutes from "./routes/stock-report.routes";
import debtReportRoutes from "./routes/debt-report.routes";
import stockMovementReportRoutes from "./routes/stock-movement-report.routes";
import authRoutes from "./routes/auth.routes";
import meRoutes from "./routes/me.routes";
import businessContextRoutes from "./routes/business-context.routes";

const app = express();

const isProduction =
    process.env.NODE_ENV === "production";

// Application security
app.disable("x-powered-by");

// Render reverse proxy configuration
if (isProduction) {
    app.set("trust proxy", 1);
}

// Cross-origin configuration
app.use(
    cors({
        origin:
            process.env.FRONTEND_URL ??
            "http://localhost:5173",

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "X-Business-Id",
        ],
    })
);

// Request parsers
app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "Supermarket Manager",
        timestamp: new Date().toISOString(),
    });
});

// Swagger documentation
if (!isProduction) {
    app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerSpec)
    );
}

// Authentication and business context
app.use("/api/me", meRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/business-context", businessContextRoutes);

// Business operations
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/stock", stockRoutes);

// Dashboard and cash flow
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/cash-flow", cashFlowRoutes);

// Financial and operational reports
app.use("/api/reports", reportRoutes);
app.use("/api/reports/sales", salesReportRoutes);
app.use("/api/reports/expenses", expenseReportRoutes);
app.use("/api/reports/profit", profitReportRoutes);
app.use("/api/reports/stock", stockReportRoutes);
app.use("/api/reports/debt", debtReportRoutes);
app.use(
    "/api/reports/stock-movement",
    stockMovementReportRoutes
);

// Handle unknown API routes
app.use("/api", (_req, res) => {
    res.status(404).json({
        message: "API endpoint not found",
        code: "NOT_FOUND",
    });
});

// Serve the React production application
if (isProduction) {
    const frontendPath = path.resolve(
        __dirname,
        "../../frontend/dist"
    );

    app.use(express.static(frontendPath));

    // React Router fallback — Express 5 syntax
    app.get("/{*splat}", (_req, res) => {
        res.sendFile(
            path.join(frontendPath, "index.html")
        );
    });
}

// Invalid JSON error handler
const jsonErrorHandler: ErrorRequestHandler = (
    err,
    req,
    res,
    next
) => {
    if (
        err instanceof SyntaxError &&
        "body" in err &&
        (err as { status?: number }).status === 400
    ) {
        res.status(400).json({
            message: "Invalid JSON request body",
        });

        return;
    }

    next(err);
};

app.use(jsonErrorHandler);

export default app;