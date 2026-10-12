
import apiClient from "./client";

export interface DashboardSummary {
    period: {
        startDate: string;
        endDate: string;
    };

    sales: {
        revenue: number;
        costOfGoodsSold: number;
        grossProfit: number;
        numberOfSales: number;
    };

    expenses: {
        total: number;
    };

    netProfit: number;

    cash: {
        totalIn: number;
        totalOut: number;
        netMovement: number;
    };

    mtnMomo: {
        totalIn: number;
        totalOut: number;
        netMovement: number;
    };

    credit: {
        periodCreditSales: number;
        periodCustomerPayments: number;
        outstandingBalance: number;
    };

    stock: {
        totalProducts: number;
        lowStockProducts: number;
        outOfStockProducts: number;
        totalStockUnits: number;
        stockValue: number;
    };

    recentSales: Array<{
        id: string;
        totalAmount: number;
        paymentMethod: string;
        saleDate: string;
    }>;
    dailyPerformance: DailyPerformance[];
    topSellingProducts: TopSellingProduct[];
    stockAlerts: StockAlert[];
}

export interface DailyPerformance {
    date: string;
    revenue: number;
    costOfGoodsSold: number;
    grossProfit: number;
}

export interface TopSellingProduct {
    productId: string;
    productName: string;
    quantitySold: number;
    revenue: number;
    costOfGoodsSold: number;
    grossProfit: number;
}

export interface StockAlert {
    productId: string;
    productName: string;
    sku: string;
    currentStock: number;
    minimumStock: number;
    suggestedReorderQuantity: number;
    status: "LOW_STOCK" | "OUT_OF_STOCK";
}


export async function getDashboardSummary(
    startDate: string,
    endDate: string
): Promise<DashboardSummary> {
    const response =
        await apiClient.get<DashboardSummary>(
            "/dashboard/summary",
            {
                params: {
                    startDate,
                    endDate,
                },
            }
        );

    const data = response.data;

    return {
        ...data,

        sales: {
            ...data.sales,
            revenue: Number(data.sales.revenue),
            costOfGoodsSold: Number(
                data.sales.costOfGoodsSold
            ),
            grossProfit: Number(
                data.sales.grossProfit
            ),
        },

        expenses: {
            total: Number(data.expenses.total),
        },

        netProfit: Number(data.netProfit),

        cash: {
            totalIn: Number(data.cash.totalIn),
            totalOut: Number(data.cash.totalOut),
            netMovement: Number(
                data.cash.netMovement
            ),
        },

        mtnMomo: {
            totalIn: Number(data.mtnMomo.totalIn),
            totalOut: Number(data.mtnMomo.totalOut),
            netMovement: Number(
                data.mtnMomo.netMovement
            ),
        },

        credit: {
            periodCreditSales: Number(
                data.credit.periodCreditSales
            ),
            periodCustomerPayments: Number(
                data.credit.periodCustomerPayments
            ),
            outstandingBalance: Number(
                data.credit.outstandingBalance
            ),
        },

        stock: {
            ...data.stock,
            stockValue: Number(
                data.stock.stockValue
            ),
        },

        recentSales: data.recentSales.map(
            (sale) => ({
                ...sale,
                totalAmount: Number(
                    sale.totalAmount
                ),
            })
        ),

        dailyPerformance: data.dailyPerformance.map(
    (day) => ({
        ...day,
        revenue: Number(day.revenue),
        costOfGoodsSold: Number(
            day.costOfGoodsSold
        ),
        grossProfit: Number(day.grossProfit),
    })
),

topSellingProducts: data.topSellingProducts.map((product) => ({
    ...product,
    quantitySold: Number(product.quantitySold),
    revenue: Number(product.revenue),
    costOfGoodsSold: Number(product.costOfGoodsSold),
    grossProfit: Number(product.grossProfit),
})),
    };
}