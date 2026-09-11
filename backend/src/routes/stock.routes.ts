import { Router } from "express";

import {
    createStockAdjustmentController,
    getStockSummaryController,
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

export default stockRoutes;