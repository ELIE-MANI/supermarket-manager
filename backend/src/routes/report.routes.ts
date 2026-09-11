import { Router } from "express";

import {
    getReportSummaryController,
} from "../controllers/report.controller";

const reportRoutes = Router();

reportRoutes.get(
    "/summary",
    getReportSummaryController
);

export default reportRoutes;