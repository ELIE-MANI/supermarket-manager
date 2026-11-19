
import { Router } from "express";

import {
    getProfitReportController,
} from "../controllers/profit-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { requireRole } from "../middleware/require-role";
import { BusinessRole } from "../entities/BusinessMembership";

const profitReportRoutes = Router();

profitReportRoutes.use(authenticate);
profitReportRoutes.use(requireBusinessAccess);
profitReportRoutes.use(
    requireRole(
        BusinessRole.OWNER,
        BusinessRole.MANAGER
    )
);
profitReportRoutes.get(
    "/",
    getProfitReportController
);

export default profitReportRoutes;
