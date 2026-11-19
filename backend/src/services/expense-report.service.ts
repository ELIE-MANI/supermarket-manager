
import { Between } from "typeorm";
import { LessThan, MoreThanOrEqual } from "typeorm";

import { AppDataSource } from "../config/database";

import {
    Expense,
    ExpensePaymentMethod,
} from "../entities/Expense";

import {
    parseFinancialDateRange,
} from "./cash-flow.service";

export interface ExpenseReport {
    period: {
        startDate: string;
        endDate: string;
    };

    summary: {
        totalExpenses: string;
        numberOfExpenses: number;
        cashExpenses: string;
        mtnMomoExpenses: string;
    };

    categories: {
        category: string;
        total: string;
    }[];

    expenses: {
        id: string;
        category: string;
        amount: string;
        paymentMethod: ExpensePaymentMethod;
        expenseDate: Date;
        notes: string | null;
    }[];
}

const toCents = (value: string | number): number =>
    Math.round(Number(value) * 100);

const formatMoney = (cents: number): string =>
    (cents / 100).toFixed(2);

export async function getExpenseReport(
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<ExpenseReport> {
    const { startDate, endExclusive } =
        parseFinancialDateRange(
            startDateInput,
            endDateInput
        );

    const dateParams = { startDate, endExclusive };

    const expenseRepository =
        AppDataSource.getRepository(Expense);

    // --------------------------------------------------
    // EXPENSE SUMMARY
    // --------------------------------------------------

    const summaryResult = await expenseRepository
        .createQueryBuilder("expense")
        .select(
            "COALESCE(SUM(expense.amount), 0)",
            "totalExpenses"
        )
        .addSelect(
            "COUNT(expense.id)",
            "numberOfExpenses"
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
        .getRawOne<{
            totalExpenses: string;
            numberOfExpenses: string;
        }>();

    // --------------------------------------------------
    // EXPENSES BY PAYMENT METHOD
    // --------------------------------------------------

    const paymentMethodResults = await expenseRepository
        .createQueryBuilder("expense")
        .select("expense.paymentMethod", "paymentMethod")
        .addSelect(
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
        .groupBy("expense.paymentMethod")
        .getRawMany<{
            paymentMethod: ExpensePaymentMethod;
            total: string;
        }>();

    let cashExpensesCents = 0;
    let momoExpensesCents = 0;

    for (const result of paymentMethodResults) {
        const amount = toCents(result.total);

        if (
            result.paymentMethod ===
            ExpensePaymentMethod.CASH
        ) {
            cashExpensesCents = amount;
        }

        if (
            result.paymentMethod ===
            ExpensePaymentMethod.MTN_MOMO
        ) {
            momoExpensesCents = amount;
        }
    }

    // --------------------------------------------------
    // EXPENSES BY CATEGORY
    // --------------------------------------------------

    const categoryResults = await expenseRepository
        .createQueryBuilder("expense")
        .select("expense.category", "category")
        .addSelect(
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
        .groupBy("expense.category")
        .orderBy("SUM(expense.amount)", "DESC")
        .getRawMany<{
            category: string;
            total: string;
        }>();

    const categories = categoryResults.map((result) => ({
        category: result.category,
        total: formatMoney(toCents(result.total)),
    }));

    // --------------------------------------------------
    // INDIVIDUAL EXPENSES
    // --------------------------------------------------

 const expenseRecords = await expenseRepository
    .createQueryBuilder("expense")
    .where("expense.businessId = :businessId", {
        businessId,
    })
    .andWhere(
        "expense.expenseDate >= :startDate",
        { startDate }
    )
    .andWhere(
        "expense.expenseDate < :endExclusive",
        { endExclusive }
    )
    .orderBy("expense.expenseDate", "DESC")
    .getMany();
    
    const expenses = expenseRecords.map((expense) => ({
        id: expense.id,
        category: expense.category,
        amount: formatMoney(toCents(expense.amount)),
        paymentMethod: expense.paymentMethod,
        expenseDate: expense.expenseDate,
        notes: expense.notes,
    }));

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        summary: {
            totalExpenses: formatMoney(
                toCents(summaryResult?.totalExpenses ?? 0)
            ),
            numberOfExpenses: Number(
                summaryResult?.numberOfExpenses ?? 0
            ),
            cashExpenses: formatMoney(cashExpensesCents),
            mtnMomoExpenses: formatMoney(momoExpensesCents),
        },

        categories,
        expenses,
    };
}
