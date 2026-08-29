import {Request, Response} from "express";
import { AppDataSource } from "../config/database";
import { Product } from "../entities/Product";
import { Category } from "../entities/Category";

const productRepository = AppDataSource.getRepository(Product);
const categoryRepository = AppDataSource.getRepository(Category);


export const createProduct = async(
    req:Request,
    res:Response
): Promise<void> =>{
    try{
        const{
            name,
            sku,
            barcode,
            buyingPrice,
            sellingPrice,
            minimumStock,
            categoryId
        } = req.body;

        if(
            !name ||
            !sku ||
            buyingPrice === undefined ||
            sellingPrice === undefined ||
            !categoryId
        ){
            res.status(400).json({
                message:
                "Name, SKU, buying price, selling price, and category ID are required"
            });
            return;
        }

        const category = await categoryRepository.findOne({
            where:{id : categoryId}
        });

        if(!category){
            res.status(404).json({
                message:"Category not found"
            });
            return;
        }

        const existingSku = await productRepository.findOne({
            where:{sku},
        });

        if(existingSku){
            res.status(409).json({
                message:"Product with this SKU already exists"
            });
            return;
        }

        if(barcode){
            const existingBarcode = await productRepository.findOne({
                where:{barcode},
            });

            if(existingBarcode){
                res.status(409).json({
                    message:"Product with this barcode already exists"
                });
                return;
            }

    }

    if (Number(buyingPrice) < 0 || Number(sellingPrice) < 0) {
        res.status(400).json({
            message: "Buying price and selling price must be non-negative numbers",
        });
        return;
    }

    const product = productRepository.create({
        name,
        sku,
        barcode: barcode || null,
        buyingPrice: String(buyingPrice),
        sellingPrice: String(sellingPrice),
        minimumStock: minimumStock !== undefined ? Number(minimumStock) : 5,
        isActive: true,
        category,
        categoryId
    });

    const savedProduct = await productRepository.save(product);

    res.status(201).json(savedProduct);
} catch (error:any){
    console.error("Error creating product:", error);
    res.status(500).json({
        message:"Failed to create product",
    });
}
}

export const getProducts = async(
    _req:Request,
    res:Response
): Promise<void> =>{
    try{
        const products = await productRepository.find({
            relations:{
                category:true
            },
            order:{
                name:"ASC"
            },
        });

        res.status(200).json(products);
    } catch (error:any){
        console.error("Error fetching products:", error);
        res.status(500).json({
            message:"Failed to fetch products",
        });
    }


};

export const getProductById = async(
    req:Request,
    res:Response
): Promise<void> =>{
    try{
        const {id} = req.params;

        const product = await productRepository.findOne({
            where:{id: String(id)},
            relations:{
                category:true
            }
        });

        if(!product){
            res.status(404).json({
                message:"Product not found"
            });
            return;
        }

        res.status(200).json(product);
    } catch (error:any){
        console.error("Error fetching product:", error);
        res.status(500).json({
            message:"Failed to fetch product",
        });
    }
}
