import { AppDataSource } from "../config/database";
import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Expense } from "../entities/Expense";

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

export const getReportSummary = async (
    startDateInput: string,
    endDateInput: string
): Promise<ReportSummary> => {
    const startDate = new Date(`${startDateInput}T00:00:00.000`);
    const endDate = new Date(`${endDateInput}T23:59:59.999`);

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        throw new Error("Invalid start date or end date");
    }

    if (startDate > endDate) {
        throw new Error("Start date cannot be after end date");
    }

    const saleRepository = AppDataSource.getRepository(Sale);
    const saleItemRepository = AppDataSource.getRepository(SaleItem);
    const expenseRepository = AppDataSource.getRepository(Expense);

    const revenueResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
            "total"
        )
        .where("sale.saleDate >= :startDate", { startDate })
        .andWhere("sale.saleDate <= :endDate", { endDate })
        .getRawOne();

    const cogsResult = await saleItemRepository
        .createQueryBuilder("item")
        .innerJoin(Sale, "sale", "sale.id = item.sale_id")
        .select(
            "COALESCE(SUM(item.quantity * CAST(item.unitCost AS NUMERIC)), 0)",
            "total"
        )
        .where("sale.saleDate >= :startDate", { startDate })
        .andWhere("sale.saleDate <= :endDate", { endDate })
        .getRawOne();

    const expensesResult = await expenseRepository
        .createQueryBuilder("expense")
        .select(
            "COALESCE(SUM(CAST(expense.amount AS NUMERIC)), 0)",
            "total"
        )
        .where("expense.expenseDate >= :startDate", { startDate })
        .andWhere("expense.expenseDate <= :endDate", { endDate })
        .getRawOne();

    const revenue = Number(revenueResult?.total ?? 0);
    const costOfGoodsSold = Number(cogsResult?.total ?? 0);
    const totalExpenses = Number(expensesResult?.total ?? 0);

    const grossProfit = revenue - costOfGoodsSold;
    const netProfit = grossProfit - totalExpenses;

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },
        sales: {
            revenue: revenue.toFixed(2),
            costOfGoodsSold: costOfGoodsSold.toFixed(2),
            grossProfit: grossProfit.toFixed(2),
        },
        expenses: {
            total: totalExpenses.toFixed(2),
        },
        netProfit: netProfit.toFixed(2),
    };
};