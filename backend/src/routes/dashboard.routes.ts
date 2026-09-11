import { Router } from "express";
import {
    getDashboardSummaryController,
} from "../controllers/dashboard.controller";

const dashboardRoutes = Router();

dashboardRoutes.get(
    "/summary",
    getDashboardSummaryController
);

export default dashboardRoutes;