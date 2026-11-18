import { Router } from "express";

import {
    createPurchaseController,
    getPurchasesController,
    getPurchaseByIdController,
} from "../controllers/purchase.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";
import { validateUuidParam } from "../utils/validate-uuid";

const router = Router();

router.use(authenticate);
router.use(requireBusinessAccess);

router.get("/", getPurchasesController);

router.get(
    "/:id",
    validateUuidParam("id"),
    getPurchaseByIdController
);

router.post("/", createPurchaseController);

export default router;
