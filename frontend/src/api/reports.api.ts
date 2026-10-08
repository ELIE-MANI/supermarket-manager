import apiClient from "./client";
import { type DateRange } from "../types/date-range";

/* =========================================================
   SUMMARY REPORT
========================================================= */

export interface ReportSummary {
    period: {
        startDate: string;
        endDate: string;
    };
    sales: {
        revenue: number;
        costOfGoodsSold: number;
        grossProfit: number;
    };
    expenses: {
        total: number;
    };
    netProfit: number;
}

/* =========================================================
   SALES REPORT
========================================================= */

export interface SalesReport {
    period: {
        startDate: string;
        endDate: string;
    };
    summary: {
        totalRevenue: number;
        numberOfSales: number;
        cashSales: number;
        mtnMomoSales: number;
        creditSales: number;
    };
    products: {
        productId: string;
        productName: string;
        quantitySold: number;
        revenue: number;
        costOfGoodsSold: number;
        grossProfit: number;
    }[];
}

/* =========================================================
   EXPENSE REPORT
========================================================= */

export interface ExpenseReport {
    period: {
        startDate: string;
        endDate: string;
    };
    summary: {
        totalExpenses: number;
        numberOfExpenses: number;
        cashExpenses: number;
        mtnMomoExpenses: number;
    };
    categories: {
        category: string;
        total: number;
    }[];
    expenses: {
        id: string;
        category: string;
        amount: number;
        paymentMethod: "CASH" | "MTN_MOMO";
        expenseDate: string;
        notes: string | null;
    }[];
}

/* =========================================================
   PROFIT REPORT
========================================================= */

export interface ProfitReport {
    period: {
        startDate: string;
        endDate: string;
    };
    revenue: {
        total: number;
    };
    costOfGoodsSold: number;
    grossProfit: number;
    grossProfitMargin: number;
    operatingExpenses: number;
    netProfit: number;
    netProfitMargin: number;
}

/* =========================================================
   STOCK REPORT
========================================================= */

export type StockReportStatus =
    | "IN_STOCK"
    | "LOW_STOCK"
    | "OUT_OF_STOCK";

export interface StockReport {
    summary: {
        totalProducts: number;
        totalStockUnits: number;
        totalStockValue: number;
        potentialRevenue: number;
        potentialGrossProfit: number;
        lowStockProducts: number;
        outOfStockProducts: number;
    };
    products: {
        productId: string;
        productName: string;
        sku: string;
        currentStock: number;
        buyingPrice: number;
        sellingPrice: number;
        stockValue: number;
        potentialRevenue: number;
        potentialGrossProfit: number;
        status: StockReportStatus;
    }[];
}

/* =========================================================
   DEBT REPORT
========================================================= */

export type LoanStatus = "ACTIVE" | "PAID";

export interface DebtReport {
    summary: {
        totalCustomerCredit: number;
        totalCustomerPayments: number;
        totalCustomerOutstanding: number;

        totalLoans: number;
        totalBorrowed: number;
        totalLoanPayments: number;
        totalLoanOutstanding: number;
    };

    customers: {
        customerId: string;
        customerName: string;
        phone: string | null;
        totalCreditSales: number;
        totalPayments: number;
        outstandingBalance: number;
    }[];

    loans: {
        loanId: string;
        lender: string;
        originalAmount: number;
        totalPaid: number;
        remainingBalance: number;
        dueDate: string | null;
        status: LoanStatus;
    }[];
}

/* =========================================================
   STOCK MOVEMENT REPORT
========================================================= */

export interface StockMovementReport {
    period: {
        startDate: string;
        endDate: string;
    };

    summary: {
        totalPurchases: number;
        totalSales: number;
        totalAdjustmentsIn: number;
        totalAdjustmentsOut: number;
        netMovement: number;
    };

    products: {
        productId: string;
        productName: string;
        sku: string;
        purchases: number;
        sales: number;
        adjustmentsIn: number;
        adjustmentsOut: number;
        netMovement: number;
        currentStock: number;
    }[];
}

/* =========================================================
   NORMALIZATION HELPERS
========================================================= */

function normalizeSummary(
    report: {
        sales: {
            revenue: string;
            costOfGoodsSold: string;
            grossProfit: string;
        };
        expenses: {
            total: string;
        };
        netProfit: string;
        period: {
            startDate: string;
            endDate: string;
        };
    }
): ReportSummary {
    return {
        period: report.period,

        sales: {
            revenue: Number(report.sales.revenue),
            costOfGoodsSold: Number(report.sales.costOfGoodsSold),
            grossProfit: Number(report.sales.grossProfit),
        },

        expenses: {
            total: Number(report.expenses.total),
        },

        netProfit: Number(report.netProfit),
    };
}

/* =========================================================
   API FUNCTIONS
========================================================= */

export async function getReportSummary(
    range: DateRange
): Promise<ReportSummary> {
    const response = await apiClient.get("/reports/summary", {
        params: range,
    });

    return normalizeSummary(response.data);
}

export async function getSalesReport(
    range: DateRange
): Promise<SalesReport> {
    const response = await apiClient.get("/reports/sales", {
        params: range,
    });

    const report = response.data;

    return {
        period: report.period,

        summary: {
            totalRevenue: Number(report.summary.totalRevenue),
            numberOfSales: Number(report.summary.numberOfSales),
            cashSales: Number(report.summary.cashSales),
            mtnMomoSales: Number(report.summary.mtnMomoSales),
            creditSales: Number(report.summary.creditSales),
        },

        products: report.products.map(
            (product: SalesReport["products"][number]) => ({
                ...product,
                quantitySold: Number(product.quantitySold),
                revenue: Number(product.revenue),
                costOfGoodsSold: Number(product.costOfGoodsSold),
                grossProfit: Number(product.grossProfit),
            })
        ),
    };
}

export async function getExpenseReport(
    range: DateRange
): Promise<ExpenseReport> {
    const response = await apiClient.get("/reports/expenses", {
        params: range,
    });

    const report = response.data;

    return {
        period: report.period,

        summary: {
            totalExpenses: Number(report.summary.totalExpenses),
            numberOfExpenses: Number(report.summary.numberOfExpenses),
            cashExpenses: Number(report.summary.cashExpenses),
            mtnMomoExpenses: Number(report.summary.mtnMomoExpenses),
        },

        categories: report.categories.map(
            (category: ExpenseReport["categories"][number]) => ({
                ...category,
                total: Number(category.total),
            })
        ),

        expenses: report.expenses.map(
            (expense: ExpenseReport["expenses"][number]) => ({
                ...expense,
                amount: Number(expense.amount),
            })
        ),
    };
}

export async function getProfitReport(
    range: DateRange
): Promise<ProfitReport> {
    const response = await apiClient.get("/reports/profit", {
        params: range,
    });

    const report = response.data;

    return {
        period: report.period,

        revenue: {
            total: Number(report.revenue.total),
        },

        costOfGoodsSold: Number(report.costOfGoodsSold),
        grossProfit: Number(report.grossProfit),
        grossProfitMargin: Number(report.grossProfitMargin),
        operatingExpenses: Number(report.operatingExpenses),
        netProfit: Number(report.netProfit),
        netProfitMargin: Number(report.netProfitMargin),
    };
}

export async function getStockReport(): Promise<StockReport> {
    const response = await apiClient.get("/reports/stock");

    const report = response.data;

    return {
        summary: {
            totalProducts: Number(report.summary.totalProducts),
            totalStockUnits: Number(report.summary.totalStockUnits),
            totalStockValue: Number(report.summary.totalStockValue),
            potentialRevenue: Number(report.summary.potentialRevenue),
            potentialGrossProfit: Number(
                report.summary.potentialGrossProfit
            ),
            lowStockProducts: Number(report.summary.lowStockProducts),
            outOfStockProducts: Number(
                report.summary.outOfStockProducts
            ),
        },

        products: report.products.map(
            (product: StockReport["products"][number]) => ({
                ...product,
                currentStock: Number(product.currentStock),
                buyingPrice: Number(product.buyingPrice),
                sellingPrice: Number(product.sellingPrice),
                stockValue: Number(product.stockValue),
                potentialRevenue: Number(product.potentialRevenue),
                potentialGrossProfit: Number(
                    product.potentialGrossProfit
                ),
            })
        ),
    };
}

export async function getDebtReport(): Promise<DebtReport> {
    const response = await apiClient.get("/reports/debt");

    const report = response.data;

    return {
        summary: {
            totalCustomerCredit: Number(
                report.summary.totalCustomerCredit
            ),
            totalCustomerPayments: Number(
                report.summary.totalCustomerPayments
            ),
            totalCustomerOutstanding: Number(
                report.summary.totalCustomerOutstanding
            ),
            totalLoans: Number(report.summary.totalLoans),
            totalBorrowed: Number(report.summary.totalBorrowed),
            totalLoanPayments: Number(
                report.summary.totalLoanPayments
            ),
            totalLoanOutstanding: Number(
                report.summary.totalLoanOutstanding
            ),
        },

        customers: report.customers.map(
            (customer: DebtReport["customers"][number]) => ({
                ...customer,
                totalCreditSales: Number(customer.totalCreditSales),
                totalPayments: Number(customer.totalPayments),
                outstandingBalance: Number(
                    customer.outstandingBalance
                ),
            })
        ),

        loans: report.loans.map(
            (loan: DebtReport["loans"][number]) => ({
                ...loan,
                originalAmount: Number(loan.originalAmount),
                totalPaid: Number(loan.totalPaid),
                remainingBalance: Number(loan.remainingBalance),
            })
        ),
    };
}

export async function getStockMovementReport(
    range: DateRange
): Promise<StockMovementReport> {
    const response = await apiClient.get(
        "/reports/stock-movement",
        {
            params: range,
        }
    );

    const report = response.data;

    return {
        period: report.period,

        summary: {
            totalPurchases: Number(
                report.summary.totalPurchases
            ),
            totalSales: Number(report.summary.totalSales),
            totalAdjustmentsIn: Number(
                report.summary.totalAdjustmentsIn
            ),
            totalAdjustmentsOut: Number(
                report.summary.totalAdjustmentsOut
            ),
            netMovement: Number(
                report.summary.netMovement
            ),
        },

        products: report.products.map(
            (
                product: StockMovementReport["products"][number]
            ) => ({
                ...product,
                purchases: Number(product.purchases),
                sales: Number(product.sales),
                adjustmentsIn: Number(
                    product.adjustmentsIn
                ),
                adjustmentsOut: Number(
                    product.adjustmentsOut
                ),
                netMovement: Number(product.netMovement),
                currentStock: Number(product.currentStock),
            })
        ),
    };
}