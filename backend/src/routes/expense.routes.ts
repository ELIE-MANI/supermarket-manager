
import { Router } from "express";

import {
    createExpenseController,
    getExpensesController,
} from "../controllers/expense.controller";
import { requireRole } from "../middleware/require-role";
import { ROLES } from "../config/permissions";
import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const expenseRoutes = Router();

expenseRoutes.use(authenticate);
expenseRoutes.use(requireBusinessAccess);
expenseRoutes.use(requireRole(...ROLES.MANAGEMENT));

expenseRoutes.post("/", createExpenseController);
expenseRoutes.get("/", getExpensesController);

export default expenseRoutes;
