
import { Router } from "express";

import {
    getProfitReportController,
} from "../controllers/profit-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const profitReportRoutes = Router();

profitReportRoutes.use(authenticate);
profitReportRoutes.use(requireBusinessAccess);

profitReportRoutes.get(
    "/",
    getProfitReportController
);

export default profitReportRoutes;
