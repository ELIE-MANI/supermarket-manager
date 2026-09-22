import { Router } from "express";

import {
    getDebtReportController,
} from "../controllers/debt-report.controller";

const debtReportRoutes = Router();

debtReportRoutes.get(
    "/",
    getDebtReportController
);

export default debtReportRoutes;