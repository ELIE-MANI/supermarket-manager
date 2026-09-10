import { Router } from "express";

import {
    createExpenseController,
    getExpensesController,
} from "../controllers/expense.controller";

const expenseRoutes = Router();

expenseRoutes.post("/", createExpenseController);
expenseRoutes.get("/", getExpensesController);

export default expenseRoutes;