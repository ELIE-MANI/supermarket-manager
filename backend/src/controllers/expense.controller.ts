import { Request, Response } from "express";

import {
    createExpense,
    getExpenses,
} from "../services/expense.service";

export const createExpenseController = async (
    req: Request,
    res: Response
) => {
    try {
        const expense = await createExpense(req.body);

        return res.status(201).json(expense);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to create expense";

        return res.status(400).json({
            message,
        });
    }
};

export const getExpensesController = async (
    _req: Request,
    res: Response
) => {
    try {
        const expenses = await getExpenses();

        return res.status(200).json(expenses);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to get expenses";

        return res.status(500).json({
            message,
        });
    }
};