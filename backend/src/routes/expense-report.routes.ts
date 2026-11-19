
import { Router } from "express";

import {
    getExpenseReportController,
} from "../controllers/expense-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { requireRole } from "../middleware/require-role";
import { BusinessRole } from "../entities/BusinessMembership";

const expenseReportRoutes = Router();

expenseReportRoutes.use(authenticate);
expenseReportRoutes.use(requireBusinessAccess);
expenseReportRoutes.use(
    requireRole(
        BusinessRole.OWNER,
        BusinessRole.MANAGER
    )
);

expenseReportRoutes.get("/", getExpenseReportController);

export default expenseReportRoutes;
