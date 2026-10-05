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
        totalCreditSales: number;
        totalPayments: number;
        outstandingBalance: number;
    };

    stock: {
        totalProducts: number;
        lowStockProducts: number;
        totalStockUnits: number;
        stockValue: number;
    };

    recentSales: Array<{
        id: string;
        totalAmount: number;
        paymentMethod: string;
        saleDate: string;
    }>;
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
            totalCreditSales: Number(
                data.credit.totalCreditSales
            ),
            totalPayments: Number(
                data.credit.totalPayments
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
    };
}