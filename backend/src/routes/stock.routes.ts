import { Router } from "express";

import {
    createStockAdjustmentController,
    getStockSummaryController,
    getStockHistoryController,
} from "../controllers/stock.controller";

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
    getStockHistoryController
);


export default stockRoutes;