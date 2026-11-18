
import { Router } from "express";

import {
    createStockAdjustmentController,
    getStockSummaryController,
    getStockHistoryController,
} from "../controllers/stock.controller";

import { validateUuidParam } from "../utils/validate-uuid";
import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const stockRoutes = Router();

stockRoutes.use(authenticate);
stockRoutes.use(requireBusinessAccess);

stockRoutes.get("/", getStockSummaryController);

stockRoutes.post(
    "/adjustments",
    createStockAdjustmentController
);

stockRoutes.get(
    "/:productId/history",
    validateUuidParam("productId"),
    getStockHistoryController
);

export default stockRoutes;
