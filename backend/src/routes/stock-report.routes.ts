import { Router } from "express";

import {
    getStockReportController,
} from "../controllers/stock-report.controller";

const stockReportRoutes = Router();

stockReportRoutes.get(
    "/",
    getStockReportController
);

export default stockReportRoutes;