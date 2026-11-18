
import { Response } from "express";
import { validate as isUuid } from "uuid";

import { AppDataSource } from "../config/database";
import { Product } from "../entities/Product";
import { Category } from "../entities/Category";
import { BusinessRequest } from "../middleware/require-business-access";

const productRepository = AppDataSource.getRepository(Product);
const categoryRepository = AppDataSource.getRepository(Category);

function isUniqueViolation(error: unknown): boolean {
    if (!error || typeof error !== "object") return false;

    const dbError = error as {
        driverError?: { code?: string; constraint?: string };
        code?: string;
    };

    return (
        dbError.driverError?.code === "23505" ||
        dbError.code === "23505"
    );
}

function parsePrice(value: unknown): number | null {
    if (
        (typeof value !== "string" && typeof value !== "number") ||
        (typeof value === "string" && !value.trim())
    ) {
        return null;
    }

    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 9999999999.99) {
        return null;
    }

    return parsed;
}

function parseMinimumStock(value: unknown): number | null {
    if (value === undefined) return 5;

    if (
        (typeof value !== "string" && typeof value !== "number") ||
        (typeof value === "string" && !value.trim())
    ) {
        return null;
    }

    const parsed = Number(value);

    return Number.isSafeInteger(parsed) && parsed >= 0
        ? parsed
        : null;
}

function validateProductInput(body: unknown) {
    const data =
        body && typeof body === "object" && !Array.isArray(body)
            ? body as Record<string, unknown>
            : {};

    const name =
        typeof data.name === "string" ? data.name.trim() : "";

    const sku =
        typeof data.sku === "string" ? data.sku.trim() : "";

    const barcode =
        typeof data.barcode === "string" && data.barcode.trim()
            ? data.barcode.trim()
            : null;

    const buyingPrice = parsePrice(data.buyingPrice);
    const sellingPrice = parsePrice(data.sellingPrice);
    const minimumStock = parseMinimumStock(data.minimumStock);

    const categoryId =
        typeof data.categoryId === "string"
            ? data.categoryId
            : "";

    if (!name || !sku || !categoryId) {
        return {
            error:
                "Name, SKU, buying price, selling price, and category ID are required",
        };
    }

    if (name.length > 150 || sku.length > 50) {
        return {
            error: "Name or SKU exceeds the maximum allowed length",
        };
    }

    if (barcode && barcode.length > 100) {
        return {
            error: "Barcode exceeds the maximum allowed length",
        };
    }

    if (buyingPrice === null || sellingPrice === null) {
        return {
            error: "Prices must be valid non-negative numbers",
        };
    }

    if (minimumStock === null) {
        return {
            error: "Minimum stock must be a non-negative integer",
        };
    }

    if (!isUuid(categoryId)) {
        return {
            error: "Valid category ID is required",
        };
    }

    return {
        data: {
            name,
            sku,
            barcode,
            buyingPrice: buyingPrice.toFixed(2),
            sellingPrice: sellingPrice.toFixed(2),
            minimumStock,
            categoryId,
        },
    };
}

// CREATE PRODUCT
export const createProduct = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const result = validateProductInput(req.body);

        if (!result.data) {
            res.status(400).json({ message: result.error });
            return;
        }

        const data = result.data;

        const category = await categoryRepository.findOne({
            where: {
                id: data.categoryId,
                businessId,
            },
        });

        if (!category) {
            res.status(404).json({ message: "Category not found" });
            return;
        }

        const existingSku = await productRepository.findOne({
            where: { businessId, sku: data.sku },
        });

        if (existingSku) {
            res.status(409).json({
                message: "Product with this SKU already exists",
            });
            return;
        }

        if (data.barcode) {
            const existingBarcode = await productRepository.findOne({
                where: { businessId, barcode: data.barcode },
            });

            if (existingBarcode) {
                res.status(409).json({
                    message: "Product with this barcode already exists",
                });
                return;
            }
        }

        const product = productRepository.create({
            businessId,
            name: data.name,
            sku: data.sku,
            barcode: data.barcode,
            buyingPrice: data.buyingPrice,
            sellingPrice: data.sellingPrice,
            minimumStock: data.minimumStock,
            isActive: true,
            category,
        });

        const savedProduct = await productRepository.save(product);

        res.status(201).json(savedProduct);
    } catch (error: unknown) {
        if (isUniqueViolation(error)) {
            res.status(409).json({
                message: "Product SKU or barcode already exists",
            });
            return;
        }

        console.error("Error creating product:", error);
        res.status(500).json({
            message: "Failed to create product",
        });
    }
};

// GET ALL PRODUCTS
export const getProducts = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;

        const products = await productRepository.find({
            where: { businessId },
            relations: { category: true },
            order: { name: "ASC" },
        });

        res.status(200).json(products);
    } catch (error: unknown) {
        console.error("Error fetching products:", error);
        res.status(500).json({
            message: "Failed to fetch products",
        });
    }
};

// GET PRODUCT BY ID
export const getProductById = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const id = String(req.params.id);

        const product = await productRepository.findOne({
            where: { id, businessId },
            relations: { category: true },
        });

        if (!product) {
            res.status(404).json({
                message: "Product not found",
            });
            return;
        }

        res.status(200).json(product);
    } catch (error: unknown) {
        console.error("Error fetching product:", error);
        res.status(500).json({
            message: "Failed to fetch product",
        });
    }
};

// UPDATE PRODUCT
export const updateProduct = async (
    req: BusinessRequest,
    res: Response
): Promise<void> => {
    try {
        const businessId = req.businessContext!.businessId;
        const id = String(req.params.id);
        const result = validateProductInput(req.body);

        if (!result.data) {
            res.status(400).json({ message: result.error });
            return;
        }

        const data = result.data;

        const product = await productRepository.findOne({
            where: { id, businessId },
        });

        if (!product) {
            res.status(404).json({
                message: "Product not found",
            });
            return;
        }

        const category = await categoryRepository.findOne({
            where: {
                id: data.categoryId,
                businessId,
            },
        });

        if (!category) {
            res.status(404).json({
                message: "Category not found",
            });
            return;
        }

        const existingSku = await productRepository.findOne({
            where: { businessId, sku: data.sku },
        });

        if (existingSku && existingSku.id !== id) {
            res.status(409).json({
                message: "Product with this SKU already exists",
            });
            return;
        }

        if (data.barcode) {
            const existingBarcode = await productRepository.findOne({
                where: {
                    businessId,
                    barcode: data.barcode,
                },
            });

            if (existingBarcode && existingBarcode.id !== id) {
                res.status(409).json({
                    message: "Product with this barcode already exists",
                });
                return;
            }
        }

        product.name = data.name;
        product.sku = data.sku;
        product.barcode = data.barcode;
        product.buyingPrice = data.buyingPrice;
        product.sellingPrice = data.sellingPrice;
        product.minimumStock = data.minimumStock;
        product.category = category;

        const savedProduct = await productRepository.save(product);

        res.status(200).json(savedProduct);
    } catch (error: unknown) {
        if (isUniqueViolation(error)) {
            res.status(409).json({
                message: "Product SKU or barcode already exists",
            });
            return;
        }

        console.error("Error updating product:", error);
        res.status(500).json({
            message: "Failed to update product",
        });
    }
};