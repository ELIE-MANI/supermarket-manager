import { Between } from "typeorm";
import { AppDataSource } from "../config/database";

import {
    Expense,
    ExpensePaymentMethod,
} from "../entities/Expense";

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

export async function getExpenseReport(
    startDateInput: string,
    endDateInput: string
): Promise<ExpenseReport> {

        const startDate = new Date(
        `${startDateInput}T00:00:00.000`
    );

    const endDate = new Date(
        `${endDateInput}T23:59:59.999`
    );

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        throw new Error(
            "Invalid start date or end date"
        );
    }

    if (startDate > endDate) {
        throw new Error(
            "Start date cannot be after end date"
        );
    }

        const expenseRepository =
        AppDataSource.getRepository(Expense);

    const summaryResult =
        await expenseRepository
            .createQueryBuilder("expense")
            .select(
                `COALESCE(
                    SUM(
                        CAST(expense.amount AS NUMERIC)
                    ),
                    0
                )`,
                "totalExpenses"
            )
            .addSelect(
                `COUNT(expense.id)`,
                "numberOfExpenses"
            )
            .where(
                "expense.expenseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "expense.expenseDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

                const paymentMethodResults =
        await expenseRepository
            .createQueryBuilder("expense")
            .select(
                "expense.paymentMethod",
                "paymentMethod"
            )
            .addSelect(
                `COALESCE(
                    SUM(
                        CAST(expense.amount AS NUMERIC)
                    ),
                    0
                )`,
                "total"
            )
            .where(
                "expense.expenseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "expense.expenseDate <= :endDate",
                {
                    endDate,
                }
            )
            .groupBy("expense.paymentMethod")
            .getRawMany();

                let cashExpenses = 0;
    let momoExpenses = 0;

    for (const result of paymentMethodResults) {
        const total = Number(
            result.total ?? 0
        );

        if (
            result.paymentMethod ===
            ExpensePaymentMethod.CASH
        ) {
            cashExpenses = total;
        }

        if (
            result.paymentMethod ===
            ExpensePaymentMethod.MTN_MOMO
        ) {
            momoExpenses = total;
        }
    }

        const categoryResults =
        await expenseRepository
            .createQueryBuilder("expense")
            .select(
                "expense.category",
                "category"
            )
            .addSelect(
                `SUM(
                    CAST(expense.amount AS NUMERIC)
                )`,
                "total"
            )
            .where(
                "expense.expenseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "expense.expenseDate <= :endDate",
                {
                    endDate,
                }
            )
            .groupBy("expense.category")
            .orderBy(
                `SUM(
                    CAST(expense.amount AS NUMERIC)
                )`,
                "DESC"
            )
            .getRawMany();

                const categories =
        categoryResults.map((result) => ({
            category: result.category,
            total: Number(
                result.total ?? 0
            ).toFixed(2),
        }));

            const expenseRecords =
        await expenseRepository.find({
            where: {
                expenseDate: Between(
                    startDate,
                    endDate
                ),
            },
            order: {
                expenseDate: "DESC",
            },
        });


            const expenses =
        expenseRecords.map((expense) => ({
            id: expense.id,
            category: expense.category,
            amount: Number(
                expense.amount
            ).toFixed(2),
            paymentMethod:
                expense.paymentMethod,
            expenseDate:
                expense.expenseDate,
            notes: expense.notes,
        }));

            return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        summary: {
            totalExpenses: Number(
                summaryResult?.totalExpenses ?? 0
            ).toFixed(2),

            numberOfExpenses: Number(
                summaryResult?.numberOfExpenses ?? 0
            ),

            cashExpenses:
                cashExpenses.toFixed(2),

            mtnMomoExpenses:
                momoExpenses.toFixed(2),
        },

        categories,

        expenses,
    };
}