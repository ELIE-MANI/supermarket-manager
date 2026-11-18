
import { AppDataSource } from "../config/database";

import { Product } from "../entities/Product";
import { StockMovement } from "../entities/StockMovement";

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
    status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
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

const toCents = (value: string | number): number =>
    Math.round(Number(value) * 100);

const formatMoney = (cents: number): string =>
    (cents / 100).toFixed(2);

export async function getStockReport(
    businessId: string
): Promise<StockReport> {
    const productRepository =
        AppDataSource.getRepository(Product);

    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);

    // Only active products owned by this business.
    const products = await productRepository.find({
        where: {
            businessId,
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    // Aggregate stock only for products belonging
    // to the selected business.
    const stockRows = await stockMovementRepository
        .createQueryBuilder("movement")
        .innerJoin("movement.product", "product")
        .select("product.id", "productId")
        .addSelect(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .where("product.businessId = :businessId", {
            businessId,
        })
        .groupBy("product.id")
        .getRawMany<{
            productId: string;
            stock: string;
        }>();

    const stockMap = new Map<string, number>();

    for (const row of stockRows) {
        stockMap.set(
            row.productId,
            Number(row.stock)
        );
    }

    const reportProducts: StockReportProduct[] = [];

    let totalStockUnits = 0;
    let totalStockValueCents = 0;
    let potentialRevenueCents = 0;
    let potentialGrossProfitCents = 0;
    let lowStockProducts = 0;
    let outOfStockProducts = 0;

    for (const product of products) {
        const currentStock =
            stockMap.get(product.id) ?? 0;

        const buyingPriceCents =
            toCents(product.buyingPrice);

        const sellingPriceCents =
            toCents(product.sellingPrice);

        const stockValueCents =
            currentStock * buyingPriceCents;

        const productRevenueCents =
            currentStock * sellingPriceCents;

        const productGrossProfitCents =
            productRevenueCents - stockValueCents;

        let status: StockReportProduct["status"];

        if (currentStock <= 0) {
            status = "OUT_OF_STOCK";
            outOfStockProducts++;
        } else if (currentStock <= product.minimumStock) {
            status = "LOW_STOCK";
            lowStockProducts++;
        } else {
            status = "IN_STOCK";
        }

        totalStockUnits += currentStock;
        totalStockValueCents += stockValueCents;
        potentialRevenueCents += productRevenueCents;
        potentialGrossProfitCents += productGrossProfitCents;

        reportProducts.push({
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            currentStock,
            buyingPrice: formatMoney(buyingPriceCents),
            sellingPrice: formatMoney(sellingPriceCents),
            stockValue: formatMoney(stockValueCents),
            potentialRevenue: formatMoney(productRevenueCents),
            potentialGrossProfit:
                formatMoney(productGrossProfitCents),
            status,
        });
    }

    return {
        summary: {
            totalProducts: reportProducts.length,
            totalStockUnits,
            totalStockValue:
                formatMoney(totalStockValueCents),
            potentialRevenue:
                formatMoney(potentialRevenueCents),
            potentialGrossProfit:
                formatMoney(potentialGrossProfitCents),
            lowStockProducts,
            outOfStockProducts,
        },
        products: reportProducts,
    };
}
