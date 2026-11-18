
import { Router } from "express";

import {
    getExpenseReportController,
} from "../controllers/expense-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const expenseReportRoutes = Router();

expenseReportRoutes.use(authenticate);
expenseReportRoutes.use(requireBusinessAccess);

expenseReportRoutes.get("/", getExpenseReportController);

export default expenseReportRoutes;
