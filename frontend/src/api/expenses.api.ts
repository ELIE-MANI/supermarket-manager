    import apiClient from "./client";

export type ExpensePaymentMethod =
    | "CASH"
    | "MTN_MOMO";

export interface Expense {
    id: string;
    category: string;
    amount: number;
    paymentMethod: ExpensePaymentMethod;
    expenseDate: string;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateExpenseInput {
    category: string;
    amount: number;
    paymentMethod: ExpensePaymentMethod;
    expenseDate?: string;
    notes?: string;
}

export async function getExpenses(): Promise<Expense[]> {
    const response = await apiClient.get<Expense[]>(
        "/expenses"
    );

    return response.data.map((expense) => ({
        ...expense,
        amount: Number(expense.amount),
    }));
}

export async function createExpense(
    input: CreateExpenseInput
): Promise<Expense> {
    const response = await apiClient.post<Expense>(
        "/expenses",
        input
    );

    return {
        ...response.data,
        amount: Number(response.data.amount),
    };
}