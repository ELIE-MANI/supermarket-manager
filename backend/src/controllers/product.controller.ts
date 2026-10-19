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


export const updateProduct = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = String(req.params.id);

        const {
            name,
            sku,
            barcode,
            buyingPrice,
            sellingPrice,
            minimumStock,
            categoryId,
        } = req.body;

        // 1. Validate required fields.
        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof sku !== "string" ||
            !sku.trim() ||
            buyingPrice === undefined ||
            sellingPrice === undefined ||
            !categoryId
        ) {
            res.status(400).json({
                message:
                    "Name, SKU, buying price, selling price, and category ID are required",
            });
            return;
        }

        // 2. Validate prices and minimum stock.
        const buying = Number(buyingPrice);
        const selling = Number(sellingPrice);
        const minimum = Number(minimumStock);

        if (
            !Number.isFinite(buying) ||
            !Number.isFinite(selling) ||
            buying < 0 ||
            selling < 0
        ) {
            res.status(400).json({
                message: "Prices must be valid non-negative numbers",
            });
            return;
        }

        if (
            minimumStock === undefined ||
            !Number.isInteger(minimum) ||
            minimum < 0
        ) {
            res.status(400).json({
                message: "Minimum stock must be a non-negative integer",
            });
            return;
        }

        // 3. Find the product being edited.
        const product = await productRepository.findOne({
            where: { id },
        });

        if (!product) {
            res.status(404).json({
                message: "Product not found",
            });
            return;
        }

        // 4. Prevent another product from using the same SKU.
        const existingSku = await productRepository.findOne({
            where: { sku: sku.trim() },
        });

        if (existingSku && existingSku.id !== id) {
            res.status(409).json({
                message: "Product with this SKU already exists",
            });
            return;
        }

        // 5. Normalize the barcode and check for duplicates.
        const normalizedBarcode =
            typeof barcode === "string" && barcode.trim()
                ? barcode.trim()
                : null;

        if (normalizedBarcode) {
            const existingBarcode = await productRepository.findOne({
                where: { barcode: normalizedBarcode },
            });

            if (existingBarcode && existingBarcode.id !== id) {
                res.status(409).json({
                    message: "Product with this barcode already exists",
                });
                return;
            }
        }

        // 6. Verify that the selected category exists.
        const category = await categoryRepository.findOne({
            where: { id: String(categoryId) },
        });

        if (!category) {
            res.status(404).json({
                message: "Category not found",
            });
            return;
        }

        // 7. Update editable fields only.
        product.name = name.trim();
        product.sku = sku.trim();
        product.barcode = normalizedBarcode;
        product.buyingPrice = String(buying);
        product.sellingPrice = String(selling);
        product.minimumStock = minimum;
        product.category = category;
        product.categoryId = category.id;

        const savedProduct = await productRepository.save(product);

        res.status(200).json(savedProduct);
    } catch (error: unknown) {
        console.error("Error updating product:", error);

        res.status(500).json({
            message: "Failed to update product",
        });
    }
};