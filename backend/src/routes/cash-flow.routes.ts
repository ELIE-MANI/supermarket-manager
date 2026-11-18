
import { Router } from "express";

import {
    getCashFlowSummaryController,
} from "../controllers/cash-flow.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const cashFlowRoutes = Router();

cashFlowRoutes.use(authenticate);
cashFlowRoutes.use(requireBusinessAccess);

cashFlowRoutes.get(
    "/summary",
    getCashFlowSummaryController
);

export default cashFlowRoutes;
