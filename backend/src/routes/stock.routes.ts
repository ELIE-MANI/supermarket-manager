
import { Router } from "express";

import {
    createStockAdjustmentController,
    getStockSummaryController,
    getStockHistoryController,
} from "../controllers/stock.controller";

import { validateUuidParam } from "../utils/validate-uuid";
import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { requireRole } from "../middleware/require-role";
import { BusinessRole } from "../entities/BusinessMembership";

const stockRoutes = Router();

stockRoutes.use(authenticate);
stockRoutes.use(requireBusinessAccess);

// All active business members can view stock.
stockRoutes.get("/", getStockSummaryController);

// Only OWNER and MANAGER can adjust stock.
stockRoutes.post(
    "/adjustments",
    requireRole(
        BusinessRole.OWNER,
        BusinessRole.MANAGER
    ),
    createStockAdjustmentController
);

// All active business members can view stock history.
stockRoutes.get(
    "/:productId/history",
    validateUuidParam("productId"),
    getStockHistoryController
);

export default stockRoutes;
