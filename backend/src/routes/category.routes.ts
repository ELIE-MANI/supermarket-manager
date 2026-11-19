
import { Router } from "express";
import { requireRole } from "../middleware/require-role";
import { ROLES } from "../config/permissions";

import {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory,
} from "../controllers/category.controller";

import { authenticate } from "../middleware/authenticate";
import { requireBusinessAccess } from "../middleware/require-business-access";

const router = Router();

router.use(authenticate);
router.use(requireBusinessAccess);

router.get("/", getCategories);

router.post(
    "/",
    requireRole(...ROLES.MANAGEMENT),
    createCategory
);

router.put(
    "/:id",
    requireRole(...ROLES.MANAGEMENT),
    updateCategory
);

router.delete(
    "/:id",
    requireRole(...ROLES.MANAGEMENT),
    deleteCategory
);

export default router;
