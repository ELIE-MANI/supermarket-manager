import { Request,Response } from "express";
import { AppDataSource } from "../config/database";
import { Category } from "../entities/Category";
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