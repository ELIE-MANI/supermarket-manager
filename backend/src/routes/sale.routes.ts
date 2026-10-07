import { Router } from "express";

import {
    createSaleController,
    getSaleByIdController,
    getSalesController,
} from "../controllers/sale.controller";

import { validateBodyUuid } from "../middleware/validate-body-uuid";

const router = Router();

router.get("/", getSalesController);

router.get(
    "/:id",
    validateBodyUuid("id"),
    getSaleByIdController
);

router.post(
    "/",
    validateBodyUuid("customerId"),
    createSaleController
);

export default router;