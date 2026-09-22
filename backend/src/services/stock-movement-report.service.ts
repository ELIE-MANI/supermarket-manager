import { AppDataSource } from "../config/database";

import { Product } from "../entities/Product";
import {
    StockMovement,
    StockMovementType,
} from "../entities/StockMovement";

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

export async function getStockMovementReport(
    startDate: string,
    endDate: string
): Promise<StockMovementReport> {
    if (!startDate || !endDate) {
        throw new Error(
            "startDate and endDate are required"
        );
    }

    if (startDate > endDate) {
        throw new Error(
            "startDate cannot be after endDate"
        );
    }

    const start = new Date(
        `${startDate}T00:00:00`
    );

    const end = new Date(
        `${endDate}T23:59:59.999`
    );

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

    const reportProducts: StockMovementProductReport[] =
        [];

    for (const product of products) {
        const movementResult =
            await stockMovementRepository
                .createQueryBuilder("movement")
                .select(
                    `
                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement.type = :purchase
                                THEN movement.quantity
                                ELSE 0
                            END
                        ),
                        0
                    )
                    `,
                    "purchases"
                )
                .addSelect(
                    `
                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement.type = :sale
                                THEN ABS(movement.quantity)
                                ELSE 0
                            END
                        ),
                        0
                    )
                    `,
                    "sales"
                )
                .addSelect(
                    `
                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement.type = :adjustmentIn
                                THEN movement.quantity
                                ELSE 0
                            END
                        ),
                        0
                    )
                    `,
                    "adjustmentsIn"
                )
                .addSelect(
                    `
                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement.type = :adjustmentOut
                                THEN ABS(movement.quantity)
                                ELSE 0
                            END
                        ),
                        0
                    )
                    `,
                    "adjustmentsOut"
                )
                .where(
                    "movement.product_id = :productId",
                    {
                        productId: product.id,
                    }
                )
                .andWhere(
                    "movement.created_at BETWEEN :start AND :end",
                    {
                        start,
                        end,
                    }
                )
                .setParameters({
                    purchase:
                        StockMovementType.PURCHASE,
                    sale:
                        StockMovementType.SALE,
                    adjustmentIn:
                        StockMovementType.ADJUSTMENT_IN,
                    adjustmentOut:
                        StockMovementType.ADJUSTMENT_OUT,
                })
                .getRawOne();

        const purchases = Number(
            movementResult?.purchases ?? 0
        );

        const sales = Number(
            movementResult?.sales ?? 0
        );

        const adjustmentsIn = Number(
            movementResult?.adjustmentsIn ?? 0
        );

        const adjustmentsOut = Number(
            movementResult?.adjustmentsOut ?? 0
        );

        const netMovement =
            purchases -
            sales +
            adjustmentsIn -
            adjustmentsOut;

        const currentStockResult =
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
            currentStockResult?.stock ?? 0
        );

        reportProducts.push({
            productId: product.id,
            productName: product.name,
            sku: product.sku,

            purchases,
            sales,
            adjustmentsIn,
            adjustmentsOut,

            netMovement,
            currentStock,
        });
    }

    const totalPurchases =
        reportProducts.reduce(
            (total, product) =>
                total + product.purchases,
            0
        );

    const totalSales =
        reportProducts.reduce(
            (total, product) =>
                total + product.sales,
            0
        );

    const totalAdjustmentsIn =
        reportProducts.reduce(
            (total, product) =>
                total + product.adjustmentsIn,
            0
        );

    const totalAdjustmentsOut =
        reportProducts.reduce(
            (total, product) =>
                total + product.adjustmentsOut,
            0
        );

    const netMovement =
        totalPurchases -
        totalSales +
        totalAdjustmentsIn -
        totalAdjustmentsOut;

    return {
        period: {
            startDate,
            endDate,
        },

        summary: {
            totalPurchases,
            totalSales,
            totalAdjustmentsIn,
            totalAdjustmentsOut,
            netMovement,
        },

        products: reportProducts,
    };
}