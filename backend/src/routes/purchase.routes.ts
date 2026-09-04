import {Router} from "express";

import {createPurchaseController} from "../controllers/purchase.controller";

const router = Router();

router.post("/", createPurchaseController);

export default router