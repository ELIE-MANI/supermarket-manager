import { Router } from "express";

import {
    getProfitReportController,
} from "../controllers/profit-report.controller";

const profitReportRoutes = Router();

profitReportRoutes.get(
    "/",
    getProfitReportController
);

export default profitReportRoutes;