
import { Router } from "express";

import {
    getDebtReportController,
} from "../controllers/debt-report.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const debtReportRoutes = Router();

debtReportRoutes.use(authenticate);
debtReportRoutes.use(requireBusinessAccess);

debtReportRoutes.get("/", getDebtReportController);

export default debtReportRoutes;
