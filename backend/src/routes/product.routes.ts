
import { Router } from "express";
import { requireRole } from "../middleware/require-role";
import { ROLES } from "../config/permissions";

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
} from "../controllers/product.controller";

import { validateUuidParam } from "../utils/validate-uuid";
import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const router = Router();

router.use(authenticate);
router.use(requireBusinessAccess);

router.get("/", getProducts);

router.get(
    "/:id",
    validateUuidParam("id"),
    getProductById
);

router.post(
    "/",
    requireRole(...ROLES.MANAGEMENT),
    createProduct
);

router.put(
    "/:id",
    requireRole(...ROLES.MANAGEMENT),
    validateUuidParam("id"),
    updateProduct
);

export default router;