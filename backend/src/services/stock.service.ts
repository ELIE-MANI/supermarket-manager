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


export const getStockSummary = async (
    statusFilter?: StockSummary["status"]
): Promise<StockSummary[]> => {
    const productRepository = AppDataSource.getRepository(Product);
    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);

    // 1. Fetch active products, ordered alphabetically.
    const products = await productRepository.find({
        where: {
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    // 2. Calculate stock for all products in one grouped query.
    const stockResults = await stockMovementRepository
        .createQueryBuilder("movement")
        .select("movement.product_id", "productId")
        .addSelect(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .groupBy("movement.product_id")
        .getRawMany<{ productId: string; stock: string }>();

    // 3. Store the results for quick lookup by product ID.
    const stockByProductId = new Map<string, number>(
        stockResults.map((result) => [
            result.productId,
            Number(result.stock),
        ])
    );

    // 4. Build the stock summary for each active product.
    const summaries: StockSummary[] = products.map((product) => {
        // Products without any movements start with zero stock.
        const currentStock = stockByProductId.get(product.id) ?? 0;

        let status: StockSummary["status"];

        if (currentStock <= 0) {
            status = "OUT_OF_STOCK";
        } else if (currentStock <= product.minimumStock) {
            status = "LOW_STOCK";
        } else {
            status = "IN_STOCK";
        }

        const stockValue =
            currentStock * Number(product.buyingPrice);

        return {
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            buyingPrice: product.buyingPrice,
            sellingPrice: product.sellingPrice,
            minimumStock: product.minimumStock,
            currentStock,
            stockValue: stockValue.toFixed(2),
            status,
        };
    });

    // 5. Apply the optional status filter.
    if (statusFilter) {
        return summaries.filter(
            (summary) => summary.status === statusFilter
        );
    }

    return summaries;
};

export const createStockAdjustment = async (
    input: CreateStockAdjustmentInput
) => {
    if (!input.productId) {
        throw new Error("Product is required");
    }

    if (
        input.type !== "ADJUSTMENT_IN" &&
        input.type !== "ADJUSTMENT_OUT"
    ) {
        throw new Error("Invalid stock adjustment type");
    }

    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
        throw new Error(
            "Adjustment quantity must be a positive integer"
        );
    }

    const productRepository =
        AppDataSource.getRepository(Product);

    const product = await productRepository.findOne({
        where: {
            id: input.productId,
            isActive: true,
        },
    });

    if (!product) {
        throw new Error("Product not found");
    }

    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);

    const stockResult = await stockMovementRepository
        .createQueryBuilder("movement")
        .select(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .where("movement.product_id = :productId", {
            productId: product.id,
        })
        .getRawOne();

    const currentStock = Number(stockResult.stock);

    if (
        input.type === "ADJUSTMENT_OUT" &&
        input.quantity > currentStock
    ) {
        throw new Error(
            `Cannot remove ${input.quantity} units. Current stock is ${currentStock}`
        );
    }


    const movement = stockMovementRepository.create({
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

    return await stockMovementRepository.save(movement);
};


export const getStockHistory = async (productId: string) => {
    const productRepository =
        AppDataSource.getRepository(Product);

    const product = await productRepository.findOne({
        where: {
            id: productId,
        },
    });

    if (!product) {
        throw new Error("Product not found");
    }

    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);

    const movements = await stockMovementRepository.find({
        where: {
            product: {
                id: productId,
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