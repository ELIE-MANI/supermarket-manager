
import { Router } from "express";
import { requireRole } from "../middleware/require-role";
import { ROLES } from "../config/permissions";

import {
    getCashFlowSummaryController,
} from "../controllers/cash-flow.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const cashFlowRoutes = Router();

cashFlowRoutes.use(authenticate);
cashFlowRoutes.use(requireBusinessAccess);
cashFlowRoutes.use(requireRole(...ROLES.MANAGEMENT));

cashFlowRoutes.get(
    "/summary",
    getCashFlowSummaryController
);

export default cashFlowRoutes;
