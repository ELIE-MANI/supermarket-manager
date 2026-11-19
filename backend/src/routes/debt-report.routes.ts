
import { Router } from "express";

import {
    getDebtReportController,
} from "../controllers/debt-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { requireRole } from "../middleware/require-role";
import { BusinessRole } from "../entities/BusinessMembership";

const debtReportRoutes = Router();

debtReportRoutes.use(authenticate);
debtReportRoutes.use(requireBusinessAccess);
debtReportRoutes.use(
    requireRole(
        BusinessRole.OWNER,
        BusinessRole.MANAGER
    )
);

debtReportRoutes.get("/", getDebtReportController);

export default debtReportRoutes;
