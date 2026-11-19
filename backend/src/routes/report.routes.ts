
import { Router } from "express";

import {
    getReportSummaryController,
} from "../controllers/report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { requireRole } from "../middleware/require-role";
import { BusinessRole } from "../entities/BusinessMembership";

const reportRoutes = Router();

reportRoutes.use(authenticate);
reportRoutes.use(requireBusinessAccess);
reportRoutes.use(
    requireRole(
        BusinessRole.OWNER,
        BusinessRole.MANAGER
    )
);

reportRoutes.get(
    "/summary",
    getReportSummaryController
);

export default reportRoutes;
