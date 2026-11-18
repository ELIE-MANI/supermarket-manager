
import { Router } from "express";

import {
    getStockReportController,
} from "../controllers/stock-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const stockReportRoutes = Router();

stockReportRoutes.use(authenticate);
stockReportRoutes.use(requireBusinessAccess);

stockReportRoutes.get("/", getStockReportController);

export default stockReportRoutes;
