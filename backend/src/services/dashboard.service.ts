import { AppDataSource } from "../config/database";

import { Sale, SalePaymentMethod } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Expense } from "../entities/Expense";
import { CustomerPayment } from "../entities/CustomerPayment";
import { StockMovement } from "../entities/StockMovement";
import { Product } from "../entities/Product";

import { Between } from "typeorm";

import {
    getCashFlowSummary,
    parseFinancialDateRange,
} from "./cash-flow.service";


export interface DailyPerformance {
    date: string;
    revenue: string;
    costOfGoodsSold: string;
    grossProfit: string;
}

export interface TopSellingProduct {
    productId: string;
    productName: string;
    quantitySold: number;
    revenue: string;
    costOfGoodsSold: string;
    grossProfit: string;
}

export interface StockAlert {
    productId: string;
    productName: string;
    sku: string;
    currentStock: number;
    minimumStock: number;
    suggestedReorderQuantity: number;
    status: "LOW_STOCK" | "OUT_OF_STOCK";
}

export interface DashboardSummary {
    period: {
        startDate: string;
        endDate: string;
    };

    sales: {
        revenue: string;
        costOfGoodsSold: string;
        grossProfit: string;
        numberOfSales: number;
    };

    expenses: {
        total: string;
    };

    netProfit: string;

    cash: {
        totalIn: string;
        totalOut: string;
        netMovement: string;
    };

    mtnMomo: {
        totalIn: string;
        totalOut: string;
        netMovement: string;
    };

    credit: {
        periodCreditSales: string;
        periodCustomerPayments: string;
        outstandingBalance: string;
    };

    stock: {
        totalProducts: number;
        lowStockProducts: number;
        outOfStockProducts: number;
        totalStockUnits: number;
        stockValue: string;
    };

    recentSales: Sale[];
    dailyPerformance: DailyPerformance[];
    topSellingProducts: TopSellingProduct[];
    stockAlerts: StockAlert[];
}

// ======================================================
// HELPERS
// ======================================================

// PostgreSQL numeric values are returned as strings.
// Calculate financial differences in integer cents.

const toCents = (value: string | number): number => {
    return Math.round(Number(value) * 100);
};

const formatMoney = (cents: number): string => {
    return (cents / 100).toFixed(2);
};

// ======================================================
// DASHBOARD SUMMARY
// ======================================================

export const getDashboardSummary = async (
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<DashboardSummary> => {

    // --------------------------------------------------
    // 1. DATE VALIDATION
    // --------------------------------------------------

    const { startDate, endExclusive } =
        parseFinancialDateRange(
            startDateInput,
            endDateInput
        );

    const dateParams = {
        startDate,
        endExclusive,
    };

    // --------------------------------------------------
    // 2. REPOSITORIES
    // --------------------------------------------------

    const saleRepository =
        AppDataSource.getRepository(Sale);

    const saleItemRepository =
        AppDataSource.getRepository(SaleItem);

    const expenseRepository =
        AppDataSource.getRepository(Expense);

    const customerPaymentRepository =
        AppDataSource.getRepository(CustomerPayment);

    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);

    const productRepository =
        AppDataSource.getRepository(Product);

    // --------------------------------------------------
    // 3. SALES SUMMARY
    // --------------------------------------------------

    const salesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "revenue"
        )
        .addSelect(
            "COUNT(sale.id)",
            "numberOfSales"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere(
            "sale.saleDate >= :startDate",
            dateParams
        )
        .andWhere(
            "sale.saleDate < :endExclusive",
            dateParams
        )
        .getRawOne<{
            revenue: string;
            numberOfSales: string;
        }>();

    // --------------------------------------------------
    // 4. COST OF GOODS SOLD
    // --------------------------------------------------

    const cogsResult = await saleItemRepository
        .createQueryBuilder("item")
        .innerJoin("item.sale", "sale")
        .select(
            `COALESCE(
                SUM(
                    item.quantity *
                    CAST(item.unitCost AS NUMERIC)
                ),
                0
            )`,
            "cogs"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere(
            "sale.saleDate >= :startDate",
            dateParams
        )
        .andWhere(
            "sale.saleDate < :endExclusive",
            dateParams
        )
        .getRawOne<{ cogs: string }>();

    // --------------------------------------------------
    // 5. OPERATING EXPENSES
    // --------------------------------------------------

    const expensesResult = await expenseRepository
        .createQueryBuilder("expense")
        .select(
            "COALESCE(SUM(expense.amount), 0)",
            "total"
        )
        .where("expense.businessId = :businessId", {
            businessId,
        })
        .andWhere(
            "expense.expenseDate >= :startDate",
            dateParams
        )
        .andWhere(
            "expense.expenseDate < :endExclusive",
            dateParams
        )
        .getRawOne<{ total: string }>();

    // --------------------------------------------------
    // 6. CREDIT SALES DURING SELECTED PERIOD
    // --------------------------------------------------

    const creditSalesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere(
            "sale.paymentMethod = :paymentMethod",
            {
                paymentMethod: SalePaymentMethod.CREDIT,
            }
        )
        .andWhere(
            "sale.saleDate >= :startDate",
            dateParams
        )
        .andWhere(
            "sale.saleDate < :endExclusive",
            dateParams
        )
        .getRawOne<{ total: string }>();

    // --------------------------------------------------
    // 7. CUSTOMER PAYMENTS DURING SELECTED PERIOD
    // --------------------------------------------------

    const paymentsResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .innerJoin(
                "payment.customer",
                "customer"
            )
            .select(
                "COALESCE(SUM(payment.amount), 0)",
                "total"
            )
            .where(
                "customer.businessId = :businessId",
                { businessId }
            )
            .andWhere(
                "payment.paymentDate >= :startDate",
                dateParams
            )
            .andWhere(
                "payment.paymentDate < :endExclusive",
                dateParams
            )
            .getRawOne<{ total: string }>();

    // --------------------------------------------------
    // 8. ALL-TIME CREDIT SALES FOR THIS BUSINESS
    // --------------------------------------------------

    const allCreditSalesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere(
            "sale.paymentMethod = :paymentMethod",
            {
                paymentMethod: SalePaymentMethod.CREDIT,
            }
        )
        .getRawOne<{ total: string }>();

    // --------------------------------------------------
    // 9. ALL-TIME CUSTOMER PAYMENTS
    // --------------------------------------------------

    const allCustomerPaymentsResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .innerJoin(
                "payment.customer",
                "customer"
            )
            .select(
                "COALESCE(SUM(payment.amount), 0)",
                "total"
            )
            .where(
                "customer.businessId = :businessId",
                { businessId }
            )
            .getRawOne<{ total: string }>();

    // --------------------------------------------------
    // 10. STOCK SUMMARY
    // --------------------------------------------------

    const productRows = await productRepository.find({
        where: {
            businessId,
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    const totalProducts = productRows.length;

    // Aggregate only stock movements belonging to
    // products owned by the selected business.

    const stockRows = await stockMovementRepository
        .createQueryBuilder("movement")
        .innerJoin(
            "movement.product",
            "product"
        )
        .select(
            "movement.product_id",
            "productId"
        )
        .addSelect(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .where(
            "product.businessId = :businessId",
            { businessId }
        )
        .groupBy("movement.product_id")
        .getRawMany<{
            productId: string;
            stock: string;
        }>();

    const stockMap = new Map<string, number>();

    for (const row of stockRows) {
        stockMap.set(
            row.productId,
            Number(row.stock)
        );
    }

    let totalStockUnits = 0;
    let stockValueCents = 0;
    let lowStockProducts = 0;
    let outOfStockProducts = 0;

    const stockAlerts: StockAlert[] = [];

    for (const product of productRows) {
        const currentStock =
            stockMap.get(product.id) ?? 0;

        const minimumStock =
            product.minimumStock;

        totalStockUnits += currentStock;

        stockValueCents +=
            currentStock *
            toCents(product.buyingPrice);

        if (currentStock <= 0) {
            outOfStockProducts++;

            stockAlerts.push({
                productId: product.id,
                productName: product.name,
                sku: product.sku,
                currentStock,
                minimumStock,
                suggestedReorderQuantity:
                    minimumStock,
                status: "OUT_OF_STOCK",
            });

        } else if (currentStock <= minimumStock) {
            lowStockProducts++;

            stockAlerts.push({
                productId: product.id,
                productName: product.name,
                sku: product.sku,
                currentStock,
                minimumStock,
                suggestedReorderQuantity:
                    minimumStock - currentStock,
                status: "LOW_STOCK",
            });
        }
    }

    stockAlerts.sort((a, b) => {
        if (a.status !== b.status) {
            return a.status === "OUT_OF_STOCK"
                ? -1
                : 1;
        }

        return a.currentStock - b.currentStock;
    });

    // --------------------------------------------------
    // 11. FINANCIAL CALCULATIONS
    // --------------------------------------------------

    const revenueCents = toCents(
        salesResult?.revenue ?? 0
    );

    const costOfGoodsSoldCents = toCents(
        cogsResult?.cogs ?? 0
    );

    const expensesCents = toCents(
        expensesResult?.total ?? 0
    );

    const grossProfitCents =
        revenueCents - costOfGoodsSoldCents;

    const netProfitCents =
        grossProfitCents - expensesCents;

    const totalCreditSalesCents = toCents(
        allCreditSalesResult?.total ?? 0
    );

    const totalCustomerPaymentsCents = toCents(
        allCustomerPaymentsResult?.total ?? 0
    );

    const outstandingBalanceCents =
        totalCreditSalesCents -
        totalCustomerPaymentsCents;

    // --------------------------------------------------
    // 12. CASH FLOW
    // --------------------------------------------------

    // Reuse the secured cash-flow service so both
    // endpoints use the same financial calculations.

    const cashFlowSummary = await getCashFlowSummary(
        businessId,
        startDateInput,
        endDateInput
    );

    const cashFlow = {
        totalIn: cashFlowSummary.cash.totalIn,
        totalOut: cashFlowSummary.cash.totalOut,
        netMovement:
            cashFlowSummary.cash.netMovement,
    };

    const momoFlow = {
        totalIn: cashFlowSummary.mtnMomo.totalIn,
        totalOut: cashFlowSummary.mtnMomo.totalOut,
        netMovement:
            cashFlowSummary.mtnMomo.netMovement,
    };

    // --------------------------------------------------
    // 13. DAILY SALES PERFORMANCE
    // --------------------------------------------------

    const dailySalesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "DATE(sale.saleDate)",
            "date"
        )
        .addSelect(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "revenue"
        )
        .where(
            "sale.businessId = :businessId",
            { businessId }
        )
        .andWhere(
            "sale.saleDate >= :startDate",
            dateParams
        )
        .andWhere(
            "sale.saleDate < :endExclusive",
            dateParams
        )
        .groupBy("DATE(sale.saleDate)")
        .orderBy(
            "DATE(sale.saleDate)",
            "ASC"
        )
        .getRawMany<{
            date: string;
            revenue: string;
        }>();

    // --------------------------------------------------
    // 14. DAILY COST OF GOODS SOLD
    // --------------------------------------------------

    const dailyCogsResult = await saleItemRepository
        .createQueryBuilder("item")
        .innerJoin("item.sale", "sale")
        .select(
            "DATE(sale.saleDate)",
            "date"
        )
        .addSelect(
            `COALESCE(
                SUM(
                    item.quantity *
                    CAST(item.unitCost AS NUMERIC)
                ),
                0
            )`,
            "cogs"
        )
        .where(
            "sale.businessId = :businessId",
            { businessId }
        )
        .andWhere(
            "sale.saleDate >= :startDate",
            dateParams
        )
        .andWhere(
            "sale.saleDate < :endExclusive",
            dateParams
        )
        .groupBy("DATE(sale.saleDate)")
        .orderBy(
            "DATE(sale.saleDate)",
            "ASC"
        )
        .getRawMany<{
            date: string;
            cogs: string;
        }>();

    const dailyCogsMap = new Map<string, number>();

    for (const row of dailyCogsResult) {
        const date = String(row.date).slice(0, 10);

        dailyCogsMap.set(
            date,
            toCents(row.cogs ?? 0)
        );
    }

    const dailyPerformance: DailyPerformance[] =
        dailySalesResult.map((row) => {
            const date =
                String(row.date).slice(0, 10);

            const dailyRevenueCents =
                toCents(row.revenue ?? 0);

            const dailyCostCents =
                dailyCogsMap.get(date) ?? 0;

            return {
                date,
                revenue:
                    formatMoney(dailyRevenueCents),
                costOfGoodsSold:
                    formatMoney(dailyCostCents),
                grossProfit:
                    formatMoney(
                        dailyRevenueCents -
                        dailyCostCents
                    ),
            };
        });

    // --------------------------------------------------
    // 15. RECENT SALES
    // --------------------------------------------------

    const recentSales = await saleRepository.find({
        where: {
            businessId,
            saleDate: Between(
                startDate,
                new Date(
                    endExclusive.getTime() - 1
                )
            ),
        },
        relations: {
            customer: true,
        },
        order: {
            saleDate: "DESC",
        },
        take: 5,
    });

    // --------------------------------------------------
    // 16. TOP SELLING PRODUCTS
    // --------------------------------------------------

    const topSellingProductsResult =
        await saleItemRepository
            .createQueryBuilder("item")
            .innerJoin(
                "item.sale",
                "sale"
            )
            .innerJoin(
                "item.product",
                "product"
            )
            .select(
                "product.id",
                "productId"
            )
            .addSelect(
                "product.name",
                "productName"
            )
            .addSelect(
                "COALESCE(SUM(item.quantity), 0)",
                "quantitySold"
            )
            .addSelect(
                "COALESCE(SUM(item.totalPrice), 0)",
                "revenue"
            )
            .addSelect(
                `COALESCE(
                    SUM(
                        item.quantity *
                        CAST(item.unitCost AS NUMERIC)
                    ),
                    0
                )`,
                "costOfGoodsSold"
            )
            .addSelect(
                `COALESCE(
                    SUM(
                        CAST(item.totalPrice AS NUMERIC) -
                        (
                            item.quantity *
                            CAST(item.unitCost AS NUMERIC)
                        )
                    ),
                    0
                )`,
                "grossProfit"
            )
            .where(
                "sale.businessId = :businessId",
                { businessId }
            )
            .andWhere(
                "product.businessId = :businessId",
                { businessId }
            )
            .andWhere(
                "sale.saleDate >= :startDate",
                dateParams
            )
            .andWhere(
                "sale.saleDate < :endExclusive",
                dateParams
            )
            .groupBy("product.id")
            .addGroupBy("product.name")
            .orderBy(
                "SUM(item.quantity)",
                "DESC"
            )
            .addOrderBy(
                "SUM(item.totalPrice)",
                "DESC"
            )
            .limit(5)
            .getRawMany<{
                productId: string;
                productName: string;
                quantitySold: string;
                revenue: string;
                costOfGoodsSold: string;
                grossProfit: string;
            }>();

    const topSellingProducts: TopSellingProduct[] =
        topSellingProductsResult.map((row) => ({
            productId: row.productId,
            productName: row.productName,
            quantitySold:
                Number(row.quantitySold),
            revenue:
                formatMoney(toCents(row.revenue)),
            costOfGoodsSold:
                formatMoney(
                    toCents(row.costOfGoodsSold)
                ),
            grossProfit:
                formatMoney(
                    toCents(row.grossProfit)
                ),
        }));

    // --------------------------------------------------
    // 17. FINAL DASHBOARD RESPONSE
    // --------------------------------------------------

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        sales: {
            revenue:
                formatMoney(revenueCents),
            costOfGoodsSold:
                formatMoney(costOfGoodsSoldCents),
            grossProfit:
                formatMoney(grossProfitCents),
            numberOfSales:
                Number(
                    salesResult?.numberOfSales ?? 0
                ),
        },

        expenses: {
            total:
                formatMoney(expensesCents),
        },

        netProfit:
            formatMoney(netProfitCents),

        cash: cashFlow,

        mtnMomo: momoFlow,

        credit: {
            periodCreditSales:
                formatMoney(
                    toCents(
                        creditSalesResult?.total ?? 0
                    )
                ),
            periodCustomerPayments:
                formatMoney(
                    toCents(
                        paymentsResult?.total ?? 0
                    )
                ),
            outstandingBalance:
                formatMoney(
                    outstandingBalanceCents
                ),
        },

        stock: {
            totalProducts,
            lowStockProducts,
            outOfStockProducts,
            totalStockUnits,
            stockValue:
                formatMoney(stockValueCents),
        },

        recentSales,
        dailyPerformance,
        topSellingProducts,
        stockAlerts,
    };
};
