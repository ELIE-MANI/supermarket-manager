import { Router } from "express";

import {
    createPurchaseController,
    getPurchasesController,
    getPurchaseByIdController,
} from "../controllers/purchase.controller";

const router = Router();

router.get("/", getPurchasesController);

router.get("/:id", getPurchaseByIdController);

router.post("/", createPurchaseController);

export default router;