
import { Router } from "express";

import {
    getReportSummaryController,
} from "../controllers/report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const reportRoutes = Router();

reportRoutes.use(authenticate);
reportRoutes.use(requireBusinessAccess);

reportRoutes.get(
    "/summary",
    getReportSummaryController
);

export default reportRoutes;
