
import { Response } from "express";
import { validate as isUuid } from "uuid";

import { AppDataSource } from "../config/database";
import { Category } from "../entities/Category";
import { Product } from "../entities/Product";
import { BusinessRequest } from "../middleware/require-business-access";
import { getErrorMessage } from "../utils/api-error";

const categoryRepository = AppDataSource.getRepository(Category);
const productRepository = AppDataSource.getRepository(Product);

function getCategoryId(id: string | string[] | undefined): string | null {
    const value = Array.isArray(id) ? id[0] : id;
    return value && isUuid(value) ? value : null;
}

function isUniqueViolation(error: unknown): boolean {
    if (!error || typeof error !== "object") {
        return false;
    }

    const dbError = error as {
        driverError?: { code?: string };
        code?: string;
    };

    return (
        dbError.driverError?.code === "23505" ||
        dbError.code === "23505"
    );
}

// CREATE CATEGORY
export const createCategory = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const { name, description } = req.body ?? {};

        if (typeof name !== "string" || !name.trim()) {
            res.status(400).json({
                message: "Category name is required",
            });
            return;
        }

        const normalizedName = name.trim();

        const existingCategory = await categoryRepository.findOne({
            where: {
                businessId,
                name: normalizedName,
            },
        });

        if (existingCategory) {
            res.status(409).json({
                message: "Category with this name already exists",
            });
            return;
        }

        const category = categoryRepository.create({
            businessId,
            name: normalizedName,
            description:
                typeof description === "string" && description.trim()
                    ? description.trim()
                    : null,
        });

        const savedCategory = await categoryRepository.save(category);

        res.status(201).json(savedCategory);
    } catch (error: unknown) {
        if (isUniqueViolation(error)) {
            res.status(409).json({
                message: "Category with this name already exists",
            });
            return;
        }

        console.error("Error creating category:", error);
        res.status(500).json({
            message: getErrorMessage(error, "Failed to create category"),
        });
    }
};

// GET CATEGORIES
export const getCategories = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;

        const categories = await categoryRepository.find({
            where: { businessId },
            order: { name: "ASC" },
        });

        res.status(200).json(categories);
    } catch (error: unknown) {
        console.error("Error fetching categories:", error);
        res.status(500).json({
            message: "Failed to fetch categories",
        });
    }
};

// UPDATE CATEGORY
export const updateCategory = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const categoryId = getCategoryId(req.params.id);
        const { name, description } = req.body ?? {};

        if (!categoryId) {
            res.status(400).json({
                message: "Valid category id is required",
            });
            return;
        }

        const category = await categoryRepository.findOne({
            where: {
                id: categoryId,
                businessId,
            },
        });

        if (!category) {
            res.status(404).json({
                message: "Category not found",
            });
            return;
        }

        if (typeof name !== "string" || !name.trim()) {
            res.status(400).json({
                message: "Category name is required",
            });
            return;
        }

        const normalizedName = name.trim();

        const existingCategory = await categoryRepository.findOne({
            where: {
                businessId,
                name: normalizedName,
            },
        });

        if (
            existingCategory &&
            existingCategory.id !== categoryId
        ) {
            res.status(409).json({
                message: "Category with this name already exists",
            });
            return;
        }

        category.name = normalizedName;

        if (description !== undefined) {
            category.description =
                typeof description === "string" && description.trim()
                    ? description.trim()
                    : null;
        }

        const updatedCategory = await categoryRepository.save(category);

        res.status(200).json(updatedCategory);
    } catch (error: unknown) {
        if (isUniqueViolation(error)) {
            res.status(409).json({
                message: "Category with this name already exists",
            });
            return;
        }

        console.error("Error updating category:", error);
        res.status(500).json({
            message: getErrorMessage(error, "Failed to update category"),
        });
    }
};

// DELETE CATEGORY
export const deleteCategory = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const categoryId = getCategoryId(req.params.id);

        if (!categoryId) {
            res.status(400).json({
                message: "Valid category id is required",
            });
            return;
        }

        const category = await categoryRepository.findOne({
            where: {
                id: categoryId,
                businessId,
            },
        });

        if (!category) {
            res.status(404).json({
                message: "Category not found",
            });
            return;
        }

        const productCount = await productRepository.count({
            where: {
                businessId,
                category: {
                    id: categoryId,
                },
            },
        });

        if (productCount > 0) {
            res.status(409).json({
                message:
                    "Cannot delete this category because products are assigned to it. Reassign those products first.",
            });
            return;
        }

        await categoryRepository.remove(category);

        res.status(200).json({
            message: "Category deleted successfully",
        });
    } catch (error: unknown) {
        console.error("Error deleting category:", error);
        res.status(500).json({
            message: getErrorMessage(error, "Failed to delete category"),
        });
    }
};