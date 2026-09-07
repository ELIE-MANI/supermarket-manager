import e, { Router } from "express";
import { createSaleController } from "../controllers/sale.controller";

const router = Router();

router.post("/", createSaleController);

export default router;

