import { Router } from "express";
import {
    getCashFlowSummaryController,
} from "../controllers/cash-flow.controller";

const cashFlowRoutes = Router();

cashFlowRoutes.get(
    "/summary",
    getCashFlowSummaryController
);

export default cashFlowRoutes;