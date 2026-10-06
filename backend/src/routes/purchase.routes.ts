import { Router } from "express";

import {
    createPurchaseController,
    getPurchasesController,
} from "../controllers/purchase.controller";

const router = Router();

router.get("/", getPurchasesController);

router.post("/", createPurchaseController);

export default router;