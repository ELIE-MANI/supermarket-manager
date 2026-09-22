import { Between } from "typeorm";

import { AppDataSource } from "../config/database";
import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Expense } from "../entities/Expense";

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

export async function getProfitReport(
    startDate: string,
    endDate: string
): Promise<ProfitReport> {
    if (!startDate || !endDate) {
        throw new Error(
            "startDate and endDate are required"
        );
    }

    if (startDate > endDate) {
        throw new Error(
            "startDate cannot be after endDate"
        );
    }

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59.999`);

    const saleRepository =
        AppDataSource.getRepository(Sale);

    const saleItemRepository =
        AppDataSource.getRepository(SaleItem);

    const expenseRepository =
        AppDataSource.getRepository(Expense);

    const revenueResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
        )
        .where("sale.saleDate BETWEEN :start AND :end", {
            start,
            end,
        })
        .getRawOne();

    const cogsResult = await saleItemRepository
        .createQueryBuilder("saleItem")
        .innerJoin("saleItem.sale", "sale")
        .select(
            "COALESCE(SUM(saleItem.quantity * saleItem.unitCost), 0)",
            "total"
        )
        .where("sale.saleDate BETWEEN :start AND :end", {
            start,
            end,
        })
        .getRawOne();

    const expensesResult = await expenseRepository.find({
        where: {
            expenseDate: Between(start, end),
        },
    });

    const revenue = Number(
        revenueResult?.total ?? 0
    );

    const costOfGoodsSold = Number(
        cogsResult?.total ?? 0
    );

    const operatingExpenses =
        expensesResult.reduce(
            (total, expense) =>
                total + Number(expense.amount),
            0
        );

    const grossProfit =
        revenue - costOfGoodsSold;

    const netProfit =
        grossProfit - operatingExpenses;

    const grossProfitMargin =
        revenue === 0
            ? 0
            : (grossProfit / revenue) * 100;

    const netProfitMargin =
        revenue === 0
            ? 0
            : (netProfit / revenue) * 100;

    return {
        period: {
            startDate,
            endDate,
        },

        revenue: {
            total: revenue.toFixed(2),
        },

        costOfGoodsSold:
            costOfGoodsSold.toFixed(2),

        grossProfit:
            grossProfit.toFixed(2),

        grossProfitMargin:
            grossProfitMargin.toFixed(2),

        operatingExpenses:
            operatingExpenses.toFixed(2),

        netProfit:
            netProfit.toFixed(2),

        netProfitMargin:
            netProfitMargin.toFixed(2),
    };
}