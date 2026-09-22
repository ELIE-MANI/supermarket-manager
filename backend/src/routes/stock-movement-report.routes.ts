import { Router } from "express";

import {
    getStockMovementReportController,
} from "../controllers/stock-movement-report.controller";

const stockMovementReportRoutes = Router();

stockMovementReportRoutes.get(
    "/",
    getStockMovementReportController
);

export default stockMovementReportRoutes;