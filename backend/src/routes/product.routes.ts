import {Router} from "express";

import {
    createProduct,
    getProducts,
    getProductById,
} from "../controllers/product.controller";
import {validateUuidParam} from "../utils/validate-uuid";

const router = Router();

router.post("/", createProduct);
router.get("/", getProducts);
router.get("/:id", 
    validateUuidParam("id"),
    getProductById);

export default router;