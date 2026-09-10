import { AppDataSource} from "../config/database";
import {
    Expense,
    ExpensePaymentMethod,
} from "../entities/Expense";

export interface CreateExpenseInput {
    category: string;
    amount: string;
    paymentMethod: ExpensePaymentMethod;
    expenseDate?: Date;
    notes?: string;
}

export const createExpense = async (
    input: CreateExpenseInput
): Promise<Expense> => {
    const category = input.category?.trim();

    if (!category) {
        throw new Error("Expense category is required");
    }

    const amount = Number(input.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Expense amount must be greater than 0");
    }

    const expenseRepository = AppDataSource.getRepository(Expense);

    const expense = expenseRepository.create({
        category,
        amount: amount.toFixed(2),
        paymentMethod: input.paymentMethod,
        expenseDate: input.expenseDate ?? new Date(),
        notes: input.notes?.trim() || null,
    });

    return expenseRepository.save(expense);
};

export const getExpenses = async (): Promise<Expense[]> => {
    const expenseRepository = AppDataSource.getRepository(Expense);

    return expenseRepository.find({
        order: {
            expenseDate: "DESC",
        },
    });
};