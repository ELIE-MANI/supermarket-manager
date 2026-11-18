
import { AppDataSource } from "../config/database";
import { Sale, SalePaymentMethod } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";

import {
    parseFinancialDateRange,
} from "./cash-flow.service";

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

const toCents = (value: string | number): number =>
    Math.round(Number(value) * 100);

const formatMoney = (cents: number): string =>
    (cents / 100).toFixed(2);

export async function getSalesReport(
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<SalesReport> {
    const { startDate, endExclusive } =
        parseFinancialDateRange(
            startDateInput,
            endDateInput
        );

    const dateParams = { startDate, endExclusive };

    const saleRepository =
        AppDataSource.getRepository(Sale);

    const saleItemRepository =
        AppDataSource.getRepository(SaleItem);

    // --------------------------------------------------
    // SALES SUMMARY
    // --------------------------------------------------

    const salesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "totalRevenue"
        )
        .addSelect(
            "COUNT(sale.id)",
            "numberOfSales"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere("sale.saleDate >= :startDate", dateParams)
        .andWhere("sale.saleDate < :endExclusive", dateParams)
        .getRawOne<{
            totalRevenue: string;
            numberOfSales: string;
        }>();

    // --------------------------------------------------
    // SALES BY PAYMENT METHOD
    // --------------------------------------------------

    const paymentMethodResults = await saleRepository
        .createQueryBuilder("sale")
        .select("sale.paymentMethod", "paymentMethod")
        .addSelect(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere("sale.saleDate >= :startDate", dateParams)
        .andWhere("sale.saleDate < :endExclusive", dateParams)
        .groupBy("sale.paymentMethod")
        .getRawMany<{
            paymentMethod: SalePaymentMethod;
            total: string;
        }>();

    let cashSalesCents = 0;
    let momoSalesCents = 0;
    let creditSalesCents = 0;

    for (const result of paymentMethodResults) {
        const amount = toCents(result.total);

        if (result.paymentMethod === SalePaymentMethod.CASH) {
            cashSalesCents = amount;
        }

        if (result.paymentMethod === SalePaymentMethod.MTN_MOMO) {
            momoSalesCents = amount;
        }

        if (result.paymentMethod === SalePaymentMethod.CREDIT) {
            creditSalesCents = amount;
        }
    }

    // --------------------------------------------------
    // PRODUCT SALES
    // --------------------------------------------------

    const productResults = await saleItemRepository
        .createQueryBuilder("saleItem")
        .innerJoin("saleItem.sale", "sale")
        .innerJoin("saleItem.product", "product")
        .select("product.id", "productId")
        .addSelect("product.name", "productName")
        .addSelect(
            "COALESCE(SUM(saleItem.quantity), 0)",
            "quantitySold"
        )
        .addSelect(
            "COALESCE(SUM(saleItem.totalPrice), 0)",
            "revenue"
        )
        .addSelect(
            `COALESCE(
                SUM(
                    saleItem.quantity *
                    CAST(saleItem.unitCost AS NUMERIC)
                ),
                0
            )`,
            "costOfGoodsSold"
        )
        .where("sale.businessId = :businessId", {
            businessId,
        })
        .andWhere("product.businessId = :businessId", {
            businessId,
        })
        .andWhere("sale.saleDate >= :startDate", dateParams)
        .andWhere("sale.saleDate < :endExclusive", dateParams)
        .groupBy("product.id")
        .addGroupBy("product.name")
        .orderBy("SUM(saleItem.quantity)", "DESC")
        .getRawMany<{
            productId: string;
            productName: string;
            quantitySold: string;
            revenue: string;
            costOfGoodsSold: string;
        }>();

    const products = productResults.map((result) => {
        const revenueCents = toCents(result.revenue);
        const costCents = toCents(result.costOfGoodsSold);

        return {
            productId: result.productId,
            productName: result.productName,
            quantitySold: Number(result.quantitySold),
            revenue: formatMoney(revenueCents),
            costOfGoodsSold: formatMoney(costCents),
            grossProfit: formatMoney(revenueCents - costCents),
        };
    });

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        summary: {
            totalRevenue: formatMoney(
                toCents(salesResult?.totalRevenue ?? 0)
            ),
            numberOfSales: Number(
                salesResult?.numberOfSales ?? 0
            ),
            cashSales: formatMoney(cashSalesCents),
            mtnMomoSales: formatMoney(momoSalesCents),
            creditSales: formatMoney(creditSalesCents),
        },

        products,
    };
}
