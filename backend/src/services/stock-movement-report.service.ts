
import { AppDataSource } from "../config/database";

import { Product } from "../entities/Product";

import {
    StockMovement,
    StockMovementType,
} from "../entities/StockMovement";

import {
    parseFinancialDateRange,
} from "./cash-flow.service";

export interface StockMovementProductReport {
    productId: string;
    productName: string;
    sku: string;

    purchases: number;
    sales: number;
    adjustmentsIn: number;
    adjustmentsOut: number;

    netMovement: number;
    currentStock: number;
}

export interface StockMovementReport {
    period: {
        startDate: string;
        endDate: string;
    };

    summary: {
        totalPurchases: number;
        totalSales: number;
        totalAdjustmentsIn: number;
        totalAdjustmentsOut: number;
        netMovement: number;
    };

    products: StockMovementProductReport[];
}

interface PeriodMovementRow {
    productId: string;
    purchases: string;
    sales: string;
    adjustmentsIn: string;
    adjustmentsOut: string;
}

interface CurrentStockRow {
    productId: string;
    stock: string;
}

export async function getStockMovementReport(
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<StockMovementReport> {
    const { startDate, endExclusive } =
        parseFinancialDateRange(
            startDateInput,
            endDateInput
        );

    const productRepository =
        AppDataSource.getRepository(Product);

    const movementRepository =
        AppDataSource.getRepository(StockMovement);

    // --------------------------------------------------
    // 1. BUSINESS PRODUCTS
    // --------------------------------------------------

    const products = await productRepository.find({
        where: {
            businessId,
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    // --------------------------------------------------
    // 2. PERIOD MOVEMENTS
    // --------------------------------------------------

    const periodRows = await movementRepository
        .createQueryBuilder("movement")
        .innerJoin("movement.product", "product")
        .select("product.id", "productId")
        .addSelect(
            `COALESCE(
                SUM(
                    CASE
                        WHEN movement.type = :purchase
                        THEN movement.quantity
                        ELSE 0
                    END
                ), 0
            )`,
            "purchases"
        )
        .addSelect(
            `COALESCE(
                SUM(
                    CASE
                        WHEN movement.type = :sale
                        THEN ABS(movement.quantity)
                        ELSE 0
                    END
                ), 0
            )`,
            "sales"
        )
        .addSelect(
            `COALESCE(
                SUM(
                    CASE
                        WHEN movement.type = :adjustmentIn
                        THEN movement.quantity
                        ELSE 0
                    END
                ), 0
            )`,
            "adjustmentsIn"
        )
        .addSelect(
            `COALESCE(
                SUM(
                    CASE
                        WHEN movement.type = :adjustmentOut
                        THEN ABS(movement.quantity)
                        ELSE 0
                    END
                ), 0
            )`,
            "adjustmentsOut"
        )
        .where(
            "product.businessId = :businessId",
            { businessId }
        )
        .andWhere(
            "movement.created_at >= :startDate",
            { startDate }
        )
        .andWhere(
            "movement.created_at < :endExclusive",
            { endExclusive }
        )
        .groupBy("product.id")
        .setParameters({
            purchase: StockMovementType.PURCHASE,
            sale: StockMovementType.SALE,
            adjustmentIn:
                StockMovementType.ADJUSTMENT_IN,
            adjustmentOut:
                StockMovementType.ADJUSTMENT_OUT,
        })
        .getRawMany<PeriodMovementRow>();

    const periodMap = new Map<
        string,
        PeriodMovementRow
    >();

    for (const row of periodRows) {
        periodMap.set(row.productId, row);
    }

    // --------------------------------------------------
    // 3. ALL-TIME CURRENT STOCK
    // --------------------------------------------------

    const currentStockRows = await movementRepository
        .createQueryBuilder("movement")
        .innerJoin("movement.product", "product")
        .select("product.id", "productId")
        .addSelect(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .where(
            "product.businessId = :businessId",
            { businessId }
        )
        .groupBy("product.id")
        .getRawMany<CurrentStockRow>();

    const currentStockMap = new Map<string, number>();

    for (const row of currentStockRows) {
        currentStockMap.set(
            row.productId,
            Number(row.stock)
        );
    }

    // --------------------------------------------------
    // 4. PRODUCT REPORTS
    // --------------------------------------------------

    const reportProducts: StockMovementProductReport[] =
        products.map((product) => {
            const period = periodMap.get(product.id);

            const purchases = Number(
                period?.purchases ?? 0
            );

            const sales = Number(
                period?.sales ?? 0
            );

            const adjustmentsIn = Number(
                period?.adjustmentsIn ?? 0
            );

            const adjustmentsOut = Number(
                period?.adjustmentsOut ?? 0
            );

            const netMovement =
                purchases -
                sales +
                adjustmentsIn -
                adjustmentsOut;

            return {
                productId: product.id,
                productName: product.name,
                sku: product.sku,
                purchases,
                sales,
                adjustmentsIn,
                adjustmentsOut,
                netMovement,
                currentStock:
                    currentStockMap.get(product.id) ?? 0,
            };
        });

    // --------------------------------------------------
    // 5. BUSINESS TOTALS
    // --------------------------------------------------

    const summary = reportProducts.reduce(
        (totals, product) => {
            totals.totalPurchases += product.purchases;
            totals.totalSales += product.sales;
            totals.totalAdjustmentsIn +=
                product.adjustmentsIn;
            totals.totalAdjustmentsOut +=
                product.adjustmentsOut;
            totals.netMovement += product.netMovement;

            return totals;
        },
        {
            totalPurchases: 0,
            totalSales: 0,
            totalAdjustmentsIn: 0,
            totalAdjustmentsOut: 0,
            netMovement: 0,
        }
    );

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },
        summary,
        products: reportProducts,
    };
}
