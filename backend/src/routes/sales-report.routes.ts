import { Router } from "express";

import {
    getSalesReportController,
} from "../controllers/sales-report.controller";

const salesReportRoutes = Router();

salesReportRoutes.get(
    "/",
    getSalesReportController
);

export default salesReportRoutes;