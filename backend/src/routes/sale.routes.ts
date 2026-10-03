import e, { Router } from "express";
import { createSaleController } from "../controllers/sale.controller";
import { validateBodyUuid } from "../middleware/validate-body-uuid";

const router = Router();

router.post("/", 
    validateBodyUuid("customerId"),
    createSaleController);

export default router;

