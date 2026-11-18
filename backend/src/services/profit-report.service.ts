
import { AppDataSource } from "../config/database";

import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Expense } from "../entities/Expense";

import {
    parseFinancialDateRange,
} from "./cash-flow.service";

export interface ProfitReport {
    period: {
        startDate: string;
        endDate: string;
    };

    revenue: {
        total: string;
    };

    costOfGoodsSold: string;
    grossProfit: string;
    grossProfitMargin: string;
    operatingExpenses: string;
    netProfit: string;
    netProfitMargin: string;
}

const toCents = (value: string | number): number =>
    Math.round(Number(value) * 100);

const formatMoney = (cents: number): string =>
    (cents / 100).toFixed(2);

export async function getProfitReport(
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<ProfitReport> {
    const { startDate, endExclusive } =
        parseFinancialDateRange(
            startDateInput,
            endDateInput
        );

    const dateParams = {
        startDate,
        endExclusive,
    };

    const saleRepository =
        AppDataSource.getRepository(Sale);

    const saleItemRepository =
        AppDataSource.getRepository(SaleItem);

    const expenseRepository =
        AppDataSource.getRepository(Expense);

    // ----------------------------------------------
    // REVENUE
    // ----------------------------------------------

    const revenueResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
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
        .getRawOne<{ total: string }>();

    // ----------------------------------------------
    // COST OF GOODS SOLD
    // ----------------------------------------------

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
            "total"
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
        .getRawOne<{ total: string }>();

    // ----------------------------------------------
    // OPERATING EXPENSES
    // ----------------------------------------------

    const expensesResult = await expenseRepository
        .createQueryBuilder("expense")
        .select(
            "COALESCE(SUM(expense.amount), 0)",
            "total"
        )
        .where(
            "expense.businessId = :businessId",
            { businessId }
        )
        .andWhere(
            "expense.expenseDate >= :startDate",
            dateParams
        )
        .andWhere(
            "expense.expenseDate < :endExclusive",
            dateParams
        )
        .getRawOne<{ total: string }>();

    // ----------------------------------------------
    // FINANCIAL CALCULATIONS
    // ----------------------------------------------

    const revenueCents = toCents(
        revenueResult?.total ?? 0
    );

    const costOfGoodsSoldCents = toCents(
        cogsResult?.total ?? 0
    );

    const operatingExpensesCents = toCents(
        expensesResult?.total ?? 0
    );

    const grossProfitCents =
        revenueCents - costOfGoodsSoldCents;

    const netProfitCents =
        grossProfitCents - operatingExpensesCents;

    const grossProfitMargin =
        revenueCents === 0
            ? 0
            : (grossProfitCents / revenueCents) * 100;

    const netProfitMargin =
        revenueCents === 0
            ? 0
            : (netProfitCents / revenueCents) * 100;

    // ----------------------------------------------
    // RESPONSE
    // ----------------------------------------------

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        revenue: {
            total: formatMoney(revenueCents),
        },

        costOfGoodsSold:
            formatMoney(costOfGoodsSoldCents),

        grossProfit:
            formatMoney(grossProfitCents),

        grossProfitMargin:
            grossProfitMargin.toFixed(2),

        operatingExpenses:
            formatMoney(operatingExpensesCents),

        netProfit:
            formatMoney(netProfitCents),

        netProfitMargin:
            netProfitMargin.toFixed(2),
    };
}
