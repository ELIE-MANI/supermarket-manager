
import { Router } from "express";

import {
    getSalesReportController,
} from "../controllers/sales-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { requireRole } from "../middleware/require-role";
import { BusinessRole } from "../entities/BusinessMembership";

const salesReportRoutes = Router();

salesReportRoutes.use(authenticate);
salesReportRoutes.use(requireBusinessAccess);
salesReportRoutes.use(
    requireRole(
        BusinessRole.OWNER,
        BusinessRole.MANAGER
    )
);

salesReportRoutes.get("/", getSalesReportController);

export default salesReportRoutes;
