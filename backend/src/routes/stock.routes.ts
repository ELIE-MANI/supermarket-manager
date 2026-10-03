import { Router } from "express";

import {
    createStockAdjustmentController,
    getStockSummaryController,
    getStockHistoryController,
} from "../controllers/stock.controller";
import { validateUuidParam } from "../utils/validate-uuid";

const stockRoutes = Router();

stockRoutes.get(
    "/",
    getStockSummaryController
);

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