
import { AppDataSource } from "../config/database";

import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Expense } from "../entities/Expense";

import {
    parseFinancialDateRange,
} from "./cash-flow.service";

export interface ReportSummary {
    period: {
        startDate: string;
        endDate: string;
    };

    sales: {
        revenue: string;
        costOfGoodsSold: string;
        grossProfit: string;
    };

    expenses: {
        total: string;
    };

    netProfit: string;
}

const toCents = (value: string | number): number =>
    Math.round(Number(value) * 100);

const formatMoney = (cents: number): string =>
    (cents / 100).toFixed(2);

export const getReportSummary = async (
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<ReportSummary> => {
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

    // Revenue includes cash, mobile money, and credit sales.
    const revenueResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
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
        .getRawOne<{ total: string }>();

    // Cost of goods sold is based on recorded sale item costs.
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
        .getRawOne<{ total: string }>();

    // Expenses must belong to the same business.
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

    const revenueCents = toCents(
        revenueResult?.total ?? 0
    );

    const costOfGoodsSoldCents = toCents(
        cogsResult?.total ?? 0
    );

    const expensesCents = toCents(
        expensesResult?.total ?? 0
    );

    const grossProfitCents =
        revenueCents - costOfGoodsSoldCents;

    const netProfitCents =
        grossProfitCents - expensesCents;

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        sales: {
            revenue: formatMoney(revenueCents),
            costOfGoodsSold:
                formatMoney(costOfGoodsSoldCents),
            grossProfit:
                formatMoney(grossProfitCents),
        },

        expenses: {
            total: formatMoney(expensesCents),
        },

        netProfit: formatMoney(netProfitCents),
    };
};
