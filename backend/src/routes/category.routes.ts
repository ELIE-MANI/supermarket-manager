
import { Router } from "express";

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
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;
