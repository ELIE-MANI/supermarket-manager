import { Router } from "express";

import {
    getExpenseReportController,
} from "../controllers/expense-report.controller";

const expenseReportRoutes = Router();

expenseReportRoutes.get(
    "/",
    getExpenseReportController
);

export default expenseReportRoutes;