
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";

import { AppDataSource } from "./config/database";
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

app.use(
    cors({
        origin: "http://localhost:5173",
    })
);

app.use(express.json());

// Swagger API documentation
if (process.env.NODE_ENV !== "production") {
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
app.use("/api/reports/stock-movement", stockMovementReportRoutes);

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
