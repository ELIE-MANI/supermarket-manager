
import { Router } from "express";

import {
    createSaleController,
    getSaleByIdController,
    getSalesController,
} from "../controllers/sale.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { validateUuidParam } from "../utils/validate-uuid";

const router = Router();

router.use(authenticate);
router.use(requireBusinessAccess);

router.get("/", getSalesController);

router.get(
    "/:id",
    validateUuidParam("id"),
    getSaleByIdController
);

router.post("/", createSaleController);

export default router;
