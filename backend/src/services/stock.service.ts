
import { validate as isUuid } from "uuid";

import { AppDataSource } from "../config/database";

import {
    StockMovement,
    StockMovementType,
} from "../entities/StockMovement";

import { Product } from "../entities/Product";

export interface StockSummary {
    productId: string;
    productName: string;
    sku: string;
    buyingPrice: string;
    sellingPrice: string;
    minimumStock: number;
    currentStock: number;
    stockValue: string;
    status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
}

export interface CreateStockAdjustmentInput {
    productId: string;
    type: "ADJUSTMENT_IN" | "ADJUSTMENT_OUT";
    quantity: number;
    notes?: string;
}

export class StockValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "StockValidationError";
    }
}

export class StockProductNotFoundError extends Error {
    constructor() {
        super("Product not found");
        this.name = "StockProductNotFoundError";
    }
}

export const getStockSummary = async (
    businessId: string,
    statusFilter?: StockSummary["status"]
): Promise<StockSummary[]> => {
    const products = await AppDataSource.getRepository(Product).find({
        where: {
            businessId,
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    // Only aggregate movements for products belonging to this business.
    const stockResults = await AppDataSource
        .getRepository(StockMovement)
        .createQueryBuilder("movement")
        .innerJoin("movement.product", "product")
        .select("movement.product_id", "productId")
        .addSelect(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .where("product.businessId = :businessId", {
            businessId,
        })
        .groupBy("movement.product_id")
        .getRawMany<{ productId: string; stock: string }>();

    const stockByProductId = new Map<string, number>(
        stockResults.map((result) => [
            result.productId,
            Number(result.stock),
        ])
    );

    const summaries: StockSummary[] = products.map((product) => {
        const currentStock =
            stockByProductId.get(product.id) ?? 0;

        let status: StockSummary["status"];

        if (currentStock <= 0) {
            status = "OUT_OF_STOCK";
        } else if (currentStock <= product.minimumStock) {
            status = "LOW_STOCK";
        } else {
            status = "IN_STOCK";
        }

        return {
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            buyingPrice: product.buyingPrice,
            sellingPrice: product.sellingPrice,
            minimumStock: product.minimumStock,
            currentStock,
            stockValue: (
                currentStock * Number(product.buyingPrice)
            ).toFixed(2),
            status,
        };
    });

    return statusFilter
        ? summaries.filter((item) => item.status === statusFilter)
        : summaries;
};

export const createStockAdjustment = async (
    businessId: string,
    input: CreateStockAdjustmentInput
) => {
    if (!input || !isUuid(input.productId)) {
        throw new StockValidationError(
            "A valid product ID is required"
        );
    }

    if (
        input.type !== "ADJUSTMENT_IN" &&
        input.type !== "ADJUSTMENT_OUT"
    ) {
        throw new StockValidationError(
            "Invalid stock adjustment type"
        );
    }

    if (
        !Number.isSafeInteger(input.quantity) ||
        input.quantity <= 0
    ) {
        throw new StockValidationError(
            "Adjustment quantity must be a positive integer"
        );
    }

    if (
        input.notes !== undefined &&
        typeof input.notes !== "string"
    ) {
        throw new StockValidationError(
            "Notes must be a string"
        );
    }

    return AppDataSource.transaction(async (manager) => {
        // Lock the product before checking stock and writing a movement.
        const product = await manager.findOne(Product, {
            where: {
                id: input.productId,
                businessId,
                isActive: true,
            },
            lock: {
                mode: "pessimistic_write",
            },
        });

        if (!product) {
            throw new StockProductNotFoundError();
        }

        const stockResult = await manager
            .createQueryBuilder(StockMovement, "movement")
            .select(
                "COALESCE(SUM(movement.quantity), 0)",
                "stock"
            )
            .where("movement.product_id = :productId", {
                productId: product.id,
            })
            .getRawOne();

        const currentStock = Number(stockResult?.stock ?? 0);

        if (
            input.type === "ADJUSTMENT_OUT" &&
            input.quantity > currentStock
        ) {
            throw new StockValidationError(
                `Cannot remove ${input.quantity} units. Current stock is ${currentStock}`
            );
        }

        const movement = manager.create(StockMovement, {
            product,
            quantity:
                input.type === "ADJUSTMENT_IN"
                    ? input.quantity
                    : -input.quantity,
            type:
                input.type === "ADJUSTMENT_IN"
                    ? StockMovementType.ADJUSTMENT_IN
                    : StockMovementType.ADJUSTMENT_OUT,
            notes: input.notes?.trim() || null,
        });

        return manager.save(StockMovement, movement);
    });
};

export const getStockHistory = async (
    businessId: string,
    productId: string
) => {
    const product = await AppDataSource.getRepository(Product).findOne({
        where: {
            id: productId,
            businessId,
        },
    });

    if (!product) {
        throw new StockProductNotFoundError();
    }

    const movements = await AppDataSource
        .getRepository(StockMovement)
        .find({
            where: {
                product: {
                    id: productId,
                    businessId,
                },
            },
            relations: {
                product: true,
            },
            order: {
                createdAt: "DESC",
            },
        });

    return {
        product: {
            id: product.id,
            name: product.name,
            sku: product.sku,
        },
        movements,
    };
};
