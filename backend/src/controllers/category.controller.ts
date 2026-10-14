import { Request,Response } from "express";
import { AppDataSource } from "../config/database";
import { Category } from "../entities/Category";
import { Product } from "../entities/Product";
import { getErrorMessage } from "../utils/api-error";

const categoryRepository = AppDataSource.getRepository(Category);

export const createCategory = async(
    req:Request,
    res:Response
): Promise<void> =>{
    try{
        const {name,description} = req.body;

        if(!name){
            res.status(400).json({
                message:"Category name is required"
            });
            return;
        }

        const existingCategory = await categoryRepository.findOne({
            where:{name}
        });

        if(existingCategory){
            res.status(409).json({
                message:"Category with this name already exists"
            });
            return;
        }

        const category = categoryRepository.create({
            name,
            description: description ?? null
        });

        const savedCategory = await categoryRepository.save(category);

        res.status(201).json(savedCategory);
    } catch (error:any){
        console.error("Error creating category:", error);
        const message = getErrorMessage(error, "Failed to create category");
        res.status(500).json({
            message,
        });
    }
};

export const getCategories = async(
    _req:Request,
    res:Response
):Promise<void> =>{
    try{
        const categories = await categoryRepository.find({
            order:{
                name:"ASC"
            },
        });

        res.status(200).json(categories);
    } catch (error:any){
        console.error("Error fetching categories:", error);
        res.status(500).json({
            message:"Failed to fetch categories",
        });
    }
}

export const updateCategory = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const categoryId = Array.isArray(id) ? id[0] : id;
        const { name, description } = req.body;

        if (!categoryId) {
            res.status(400).json({
                message: "Category id is required",
            });
            return;
        }

        const category = await categoryRepository.findOne({
            where: { id: categoryId },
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
            where: { name: normalizedName },
        });

        if (existingCategory && existingCategory.id !== categoryId) {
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
        console.error("Error updating category:", error);

        res.status(500).json({
            message: getErrorMessage(error, "Failed to update category"),
        });
    }
};

export const deleteCategory = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const categoryId = Array.isArray(id) ? id[0] : id;

        if (!categoryId) {
            res.status(400).json({
                message: "Category id is required",
            });
            return;
        }

        const category = await categoryRepository.findOne({
            where: { id: categoryId },
        });

        if (!category) {
            res.status(404).json({
                message: "Category not found",
            });
            return;
        }

        const productRepository =
            AppDataSource.getRepository(Product);

        const productCount = await productRepository.count({
            where: {
                category: { id: categoryId },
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