
import { Router } from "express";

import {
    getStockMovementReportController,
} from "../controllers/stock-movement-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const stockMovementReportRoutes = Router();

stockMovementReportRoutes.use(authenticate);
stockMovementReportRoutes.use(requireBusinessAccess);

stockMovementReportRoutes.get(
    "/",
    getStockMovementReportController
);

export default stockMovementReportRoutes;
