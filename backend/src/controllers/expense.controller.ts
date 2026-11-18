import { Response } from "express";

import {
    createExpense,
    getExpenses,
    ExpenseValidationError,
} from "../services/expense.service";

import { BusinessRequest } from "../middleware/require-business-access";

export const createExpenseController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const businessId = req.businessContext!.businessId;

        const expense = await createExpense(
            businessId,
            req.body
        );

        return res.status(201).json(expense);
    } catch (error: unknown) {
        if (error instanceof ExpenseValidationError) {
            return res.status(400).json({
                message: error.message,
            });
        }

        console.error("Error creating expense:", error);

        return res.status(500).json({
            message: "Failed to create expense",
        });
    }
};

export const getExpensesController = async (
    req: BusinessRequest,
    res: Response
) => {
    try {
        const expenses = await getExpenses(
            req.businessContext!.businessId
        );

        return res.status(200).json(expenses);
    } catch (error: unknown) {
        console.error("Error retrieving expenses:", error);

        return res.status(500).json({
            message: "Failed to retrieve expenses",
        });
    }
};
