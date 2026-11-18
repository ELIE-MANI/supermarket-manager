
import { AppDataSource } from "../config/database";

import {
    Expense,
    ExpensePaymentMethod,
} from "../entities/Expense";

export interface CreateExpenseInput {
    category: string;
    amount: string | number;
    paymentMethod: ExpensePaymentMethod;
    expenseDate?: string;
    notes?: string;
}

export class ExpenseValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ExpenseValidationError";
    }
}

export const createExpense = async (
    businessId: string,
    input: CreateExpenseInput
): Promise<Expense> => {
    if (
        !input ||
        typeof input.category !== "string" ||
        !input.category.trim()
    ) {
        throw new ExpenseValidationError(
            "Expense category is required"
        );
    }

    const category = input.category.trim();

    if (category.length > 100) {
        throw new ExpenseValidationError(
            "Expense category must not exceed 100 characters"
        );
    }

    if (
        (typeof input.amount !== "string" &&
            typeof input.amount !== "number") ||
        (typeof input.amount === "string" &&
            !input.amount.trim())
    ) {
        throw new ExpenseValidationError(
            "Expense amount must be a valid positive number"
        );
    }

    const amount = Number(input.amount);

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 9999999999.99
    ) {
        throw new ExpenseValidationError(
            "Expense amount must be a valid positive number"
        );
    }

    const amountCents = Math.round(amount * 100);

    if (amountCents <= 0 || !Number.isSafeInteger(amountCents)) {
        throw new ExpenseValidationError(
            "Expense amount must be at least 0.01"
        );
    }

    if (
        !Object.values(ExpensePaymentMethod).includes(
            input.paymentMethod
        )
    ) {
        throw new ExpenseValidationError(
            "Payment method must be CASH or MTN_MOMO"
        );
    }

    if (
        input.notes !== undefined &&
        typeof input.notes !== "string"
    ) {
        throw new ExpenseValidationError(
            "Notes must be a string"
        );
    }

    let expenseDate = new Date();

    if (input.expenseDate !== undefined) {
        if (
            typeof input.expenseDate !== "string" ||
            !input.expenseDate.trim()
        ) {
            throw new ExpenseValidationError(
                "Expense date must be a valid date string"
            );
        }

        expenseDate = new Date(input.expenseDate);

        if (Number.isNaN(expenseDate.getTime())) {
            throw new ExpenseValidationError(
                "Invalid expense date"
            );
        }
    }

    const repository = AppDataSource.getRepository(Expense);

    const expense = repository.create({
        businessId,
        category,
        amount: (amountCents / 100).toFixed(2),
        paymentMethod: input.paymentMethod,
        expenseDate,
        notes: input.notes?.trim() || null,
    });

    return repository.save(expense);
};

export const getExpenses = async (
    businessId: string
): Promise<Expense[]> => {
    return AppDataSource.getRepository(Expense).find({
        where: {
            businessId,
        },
        order: {
            expenseDate: "DESC",
        },
    });
};
