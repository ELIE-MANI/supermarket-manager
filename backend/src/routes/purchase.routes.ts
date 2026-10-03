import {Router} from "express";

import {createPurchaseController} from "../controllers/purchase.controller";
import {validateBodyUuid} from "../middleware/validate-body-uuid";
const router = Router();

router.post("/", 
    validateBodyUuid("customerId"),
    createPurchaseController);

export default router