import { Router } from "express";

import {
    createSaleController,
    getSalesController,
} from "../controllers/sale.controller";

import { validateBodyUuid } from "../middleware/validate-body-uuid";

const router = Router();

router.get("/", getSalesController);

router.post(
    "/",
    validateBodyUuid("customerId"),
    createSaleController
);

export default router;