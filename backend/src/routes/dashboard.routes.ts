
import { Router } from "express";

import {
    getDashboardSummaryController,
} from "../controllers/dashboard.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const dashboardRoutes = Router();

dashboardRoutes.use(authenticate);
dashboardRoutes.use(requireBusinessAccess);

dashboardRoutes.get(
    "/summary",
    getDashboardSummaryController
);

export default dashboardRoutes;
