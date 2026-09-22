import { AppDataSource } from "../config/database";

import {
    Sale,
    SalePaymentMethod,
} from "../entities/Sale";

import { SaleItem } from "../entities/SaleItem";

export interface SalesReport {
    period: {
        startDate: string;
        endDate: string;
    };

    summary: {
        totalRevenue: string;
        numberOfSales: number;
        cashSales: string;
        mtnMomoSales: string;
        creditSales: string;
    };

    products: {
        productId: string;
        productName: string;
        quantitySold: number;
        revenue: string;
        costOfGoodsSold: string;
        grossProfit: string;
    }[];
}

export async function getSalesReport(
    startDateInput: string,
    endDateInput: string
): Promise<SalesReport> {
        const startDate = new Date(
        `${startDateInput}T00:00:00.000`
    );

    const endDate = new Date(
        `${endDateInput}T23:59:59.999`
    );

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        throw new Error(
            "Invalid start date or end date"
        );
    }

    if (startDate > endDate) {
        throw new Error(
            "Start date cannot be after end date"
        );
    }

        const saleRepository =
        AppDataSource.getRepository(Sale);

    const salesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            `COALESCE(
                SUM(CAST(sale.totalAmount AS NUMERIC)),
                0
            )`,
            "totalRevenue"
        )
        .addSelect(
            `COUNT(sale.id)`,
            "numberOfSales"
        )
        .where(
            "sale.saleDate >= :startDate",
            {
                startDate,
            }
        )
        .andWhere(
            "sale.saleDate <= :endDate",
            {
                endDate,
            }
        )
        .getRawOne();

            const paymentMethodResults =
        await saleRepository
            .createQueryBuilder("sale")
            .select(
                "sale.paymentMethod",
                "paymentMethod"
            )
            .addSelect(
                `COALESCE(
                    SUM(
                        CAST(sale.totalAmount AS NUMERIC)
                    ),
                    0
                )`,
                "total"
            )
            .where(
                "sale.saleDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "sale.saleDate <= :endDate",
                {
                    endDate,
                }
            )
            .groupBy("sale.paymentMethod")
            .getRawMany();

                let cashSales = 0;
    let momoSales = 0;
    let creditSales = 0;

    for (const result of paymentMethodResults) {
        const total = Number(result.total ?? 0);

        if (
            result.paymentMethod ===
            SalePaymentMethod.CASH
        ) {
            cashSales = total;
        }

        if (
            result.paymentMethod ===
            SalePaymentMethod.MTN_MOMO
        ) {
            momoSales = total;
        }

        if (
            result.paymentMethod ===
            SalePaymentMethod.CREDIT
        ) {
            creditSales = total;
        }
    }

        const saleItemRepository =
        AppDataSource.getRepository(SaleItem);

    const productResults =
        await saleItemRepository
            .createQueryBuilder("saleItem")
            .innerJoin(
                "saleItem.sale",
                "sale"
            )
            .innerJoin(
                "saleItem.product",
                "product"
            )
            .select(
                "product.id",
                "productId"
            )
            .addSelect(
                "product.name",
                "productName"
            )
            .addSelect(
                `SUM(saleItem.quantity)`,
                "quantitySold"
            )
            .addSelect(
                `SUM(
                    CAST(saleItem.totalPrice AS NUMERIC)
                )`,
                "revenue"
            )
            .addSelect(
                `SUM(
                    saleItem.quantity *
                    CAST(saleItem.unitCost AS NUMERIC)
                )`,
                "costOfGoodsSold"
            )
            .where(
                "sale.saleDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "sale.saleDate <= :endDate",
                {
                    endDate,
                }
            )
            .groupBy("product.id")
            .addGroupBy("product.name")
            .orderBy(
                "SUM(saleItem.quantity)",
                "DESC"
            )
            .getRawMany();


            const products =
        productResults.map((result) => {
            const quantitySold =
                Number(result.quantitySold ?? 0);

            const revenue =
                Number(result.revenue ?? 0);

            const costOfGoodsSold =
                Number(
                    result.costOfGoodsSold ?? 0
                );

            const grossProfit =
                revenue - costOfGoodsSold;

            return {
                productId: result.productId,
                productName: result.productName,
                quantitySold,
                revenue: revenue.toFixed(2),
                costOfGoodsSold:
                    costOfGoodsSold.toFixed(2),
                grossProfit:
                    grossProfit.toFixed(2),
            };
        });

            return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        summary: {
            totalRevenue: Number(
                salesResult?.totalRevenue ?? 0
            ).toFixed(2),

            numberOfSales: Number(
                salesResult?.numberOfSales ?? 0
            ),

            cashSales:
                cashSales.toFixed(2),

            mtnMomoSales:
                momoSales.toFixed(2),

            creditSales:
                creditSales.toFixed(2),
        },

        products,
    };
}