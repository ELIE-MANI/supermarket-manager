
import { Router } from "express";

import {
    getSalesReportController,
} from "../controllers/sales-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const salesReportRoutes = Router();

salesReportRoutes.use(authenticate);
salesReportRoutes.use(requireBusinessAccess);

salesReportRoutes.get("/", getSalesReportController);

export default salesReportRoutes;
