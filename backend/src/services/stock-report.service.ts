import { AppDataSource } from "../config/database";
import { Product } from "../entities/Product";
import {
    StockMovement,
} from "../entities/StockMovement";

export interface StockReportProduct {
    productId: string;
    productName: string;
    sku: string;
    currentStock: number;
    buyingPrice: string;
    sellingPrice: string;
    stockValue: string;
    potentialRevenue: string;
    potentialGrossProfit: string;
    status:
        | "IN_STOCK"
        | "LOW_STOCK"
        | "OUT_OF_STOCK";
}

export interface StockReport {
    summary: {
        totalProducts: number;
        totalStockUnits: number;
        totalStockValue: string;
        potentialRevenue: string;
        potentialGrossProfit: string;
        lowStockProducts: number;
        outOfStockProducts: number;
    };

    products: StockReportProduct[];
}

export async function getStockReport(): Promise<StockReport> {
    const productRepository =
        AppDataSource.getRepository(Product);

    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);

    const products = await productRepository.find({
        where: {
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    const reportProducts: StockReportProduct[] = [];

    for (const product of products) {
        const stockResult =
            await stockMovementRepository
                .createQueryBuilder("movement")
                .select(
                    "COALESCE(SUM(movement.quantity), 0)",
                    "stock"
                )
                .where(
                    "movement.product_id = :productId",
                    {
                        productId: product.id,
                    }
                )
                .getRawOne();

        const currentStock = Number(
            stockResult?.stock ?? 0
        );

        const buyingPrice =
            Number(product.buyingPrice);

        const sellingPrice =
            Number(product.sellingPrice);

        const stockValue =
            currentStock * buyingPrice;

        const potentialRevenue =
            currentStock * sellingPrice;

        const potentialGrossProfit =
            potentialRevenue - stockValue;

        let status:
            | "IN_STOCK"
            | "LOW_STOCK"
            | "OUT_OF_STOCK";

        if (currentStock === 0) {
            status = "OUT_OF_STOCK";
        } else if (
            currentStock <= product.minimumStock
        ) {
            status = "LOW_STOCK";
        } else {
            status = "IN_STOCK";
        }

        reportProducts.push({
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            currentStock,
            buyingPrice: buyingPrice.toFixed(2),
            sellingPrice: sellingPrice.toFixed(2),
            stockValue: stockValue.toFixed(2),
            potentialRevenue:
                potentialRevenue.toFixed(2),
            potentialGrossProfit:
                potentialGrossProfit.toFixed(2),
            status,
        });
    }

    const totalProducts =
        reportProducts.length;

    const totalStockUnits =
        reportProducts.reduce(
            (total, product) =>
                total + product.currentStock,
            0
        );

    const totalStockValue =
        reportProducts.reduce(
            (total, product) =>
                total + Number(product.stockValue),
            0
        );

    const potentialRevenue =
        reportProducts.reduce(
            (total, product) =>
                total +
                Number(product.potentialRevenue),
            0
        );

    const potentialGrossProfit =
        reportProducts.reduce(
            (total, product) =>
                total +
                Number(product.potentialGrossProfit),
            0
        );

    const lowStockProducts =
        reportProducts.filter(
            (product) =>
                product.status === "LOW_STOCK"
        ).length;

    const outOfStockProducts =
        reportProducts.filter(
            (product) =>
                product.status === "OUT_OF_STOCK"
        ).length;

    return {
        summary: {
            totalProducts,
            totalStockUnits,
            totalStockValue:
                totalStockValue.toFixed(2),
            potentialRevenue:
                potentialRevenue.toFixed(2),
            potentialGrossProfit:
                potentialGrossProfit.toFixed(2),
            lowStockProducts,
            outOfStockProducts,
        },

        products: reportProducts,
    };
}