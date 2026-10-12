import { AppDataSource } from "../config/database";
import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Expense } from "../entities/Expense";
import { Customer } from "../entities/Customer";
import { CustomerPayment } from "../entities/CustomerPayment";
import { StockMovement } from "../entities/StockMovement";
import { Product } from "../entities/Product";
import { Purchase } from "../entities/Purchase";
import {
    Loan,
    LoanReceivingMethod,
} from "../entities/Loan";

import {
    LoanPayment,
    LoanPaymentMethod,
} from "../entities/LoanPayment";
import { Between } from "typeorm";

export interface DailyPerformance {
    date: string;
    revenue: string;
    costOfGoodsSold: string;
    grossProfit: string;
}

export interface TopSellingProduct {
    productId: string;
    productName: string;
    quantitySold: number;
    revenue: string;
    costOfGoodsSold: string;
    grossProfit: string;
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
export interface DashboardSummary {
    period: {
        startDate: string;
        endDate: string;
    };

    sales: {
        revenue: string;
        costOfGoodsSold: string;
        grossProfit: string;
        numberOfSales: number;
    };

    expenses: {
        total: string;
    };

    netProfit: string;

    cash: {
        totalIn: string;
        totalOut: string;
        netMovement: string;
    };

    mtnMomo: {
        totalIn: string;
        totalOut: string;
        netMovement: string;
    };

 credit: {
    periodCreditSales: string;
    periodCustomerPayments: string;
    outstandingBalance: string;
};

stock: {
    totalProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalStockUnits: number;
    stockValue: string;
};

    recentSales: Sale[];
    dailyPerformance: DailyPerformance[];
    topSellingProducts: TopSellingProduct[];
    stockAlerts: StockAlert[];
}



export const getDashboardSummary = async (
    startDateInput: string,
    endDateInput: string
): Promise<DashboardSummary> => {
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
        throw new Error("Invalid start date or end date");
    }

    if (startDate > endDate) {
        throw new Error(
            "Start date cannot be after end date"
        );
    }

    const saleRepository = AppDataSource.getRepository(Sale);
    const saleItemRepository =
        AppDataSource.getRepository(SaleItem);
    const expenseRepository =
        AppDataSource.getRepository(Expense);
    const customerPaymentRepository =
        AppDataSource.getRepository(CustomerPayment);
    const stockMovementRepository =
        AppDataSource.getRepository(StockMovement);
    const productRepository =
        AppDataSource.getRepository(Product);

    // --------------------------------------------------
    // SALES
    // --------------------------------------------------

    const salesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
            "revenue"
        )
        .addSelect(
            "COUNT(sale.id)",
            "numberOfSales"
        )
        .where("sale.saleDate >= :startDate", {
            startDate,
        })
        .andWhere("sale.saleDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    const cogsResult = await saleItemRepository
        .createQueryBuilder("item")
        .innerJoin(
            Sale,
            "sale",
            "sale.id = item.sale_id"
        )
        .select(
            `COALESCE(
                SUM(
                    item.quantity *
                    CAST(item.unitCost AS NUMERIC)
                ),
                0
            )`,
            "cogs"
        )
        .where("sale.saleDate >= :startDate", {
            startDate,
        })
        .andWhere("sale.saleDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    // --------------------------------------------------
    // EXPENSES
    // --------------------------------------------------

    const expensesResult = await expenseRepository
        .createQueryBuilder("expense")
        .select(
            "COALESCE(SUM(CAST(expense.amount AS NUMERIC)), 0)",
            "total"
        )
        .where(
            "expense.expenseDate >= :startDate",
            { startDate }
        )
        .andWhere(
            "expense.expenseDate <= :endDate",
            { endDate }
        )
        .getRawOne();

    // --------------------------------------------------
    // CREDIT
    // --------------------------------------------------

    const creditSalesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
            "total"
        )
        .where("sale.paymentMethod = 'CREDIT'")
        .andWhere(
            "sale.saleDate >= :startDate",
            { startDate }
        )
        .andWhere(
            "sale.saleDate <= :endDate",
            { endDate }
        )
        .getRawOne();

    const paymentsResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .select(
                "COALESCE(SUM(CAST(payment.amount AS NUMERIC)), 0)",
                "total"
            )
            .where(
                "payment.paymentDate >= :startDate",
                { startDate }
            )
            .andWhere(
                "payment.paymentDate <= :endDate",
                { endDate }
            )
            .getRawOne();

    const allCreditSalesResult =
        await saleRepository
            .createQueryBuilder("sale")
            .select(
                "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
                "total"
            )
            .where("sale.paymentMethod = 'CREDIT'")
            .getRawOne();

    const allCustomerPaymentsResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .select(
                "COALESCE(SUM(CAST(payment.amount AS NUMERIC)), 0)",
                "total"
            )
            .getRawOne();

    // --------------------------------------------------
    // STOCK
    // --------------------------------------------------

    const totalProducts = await productRepository.count({
        where: {
            isActive: true,
        },
    });

    const stockRows = await stockMovementRepository
        .createQueryBuilder("movement")
        .select("movement.product_id", "productId")
        .addSelect(
            "COALESCE(SUM(movement.quantity), 0)",
            "stock"
        )
        .groupBy("movement.product_id")
        .getRawMany();

    const productRows = await productRepository.find({
        where: {
            isActive: true,
        },
    });

 let totalStockUnits = 0;
let stockValue = 0;
let lowStockProducts = 0;
let outOfStockProducts = 0;

const stockMap = new Map<string, number>();

for (const row of stockRows) {
    stockMap.set(
        row.productId,
        Number(row.stock)
    );
}


const stockAlerts: StockAlert[] = [];

for (const product of productRows) {
    const stock = stockMap.get(product.id) ?? 0;
    const minimumStock = product.minimumStock;

    totalStockUnits += stock;

    stockValue += stock * Number(product.buyingPrice);

    if (stock <= 0) {
        outOfStockProducts++;

        stockAlerts.push({
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            currentStock: stock,
            minimumStock,
            suggestedReorderQuantity: minimumStock,
            status: "OUT_OF_STOCK",
        });
    } else if (stock <= minimumStock) {
        lowStockProducts++;

        stockAlerts.push({
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            currentStock: stock,
            minimumStock,
            suggestedReorderQuantity: minimumStock - stock,
            status: "LOW_STOCK",
        });
    }
}

// Show out-of-stock products first, then the lowest stock levels.
stockAlerts.sort((a, b) => {
    if (a.status !== b.status) {
        return a.status === "OUT_OF_STOCK" ? -1 : 1;
    }

    return a.currentStock - b.currentStock;
});

    // --------------------------------------------------
    // CALCULATIONS
    // --------------------------------------------------

    const revenue = Number(
        salesResult?.revenue ?? 0
    );

    const costOfGoodsSold = Number(
        cogsResult?.cogs ?? 0
    );

    const totalExpenses = Number(
        expensesResult?.total ?? 0
    );

    const grossProfit =
        revenue - costOfGoodsSold;

    const netProfit =
        grossProfit - totalExpenses;

    const totalCreditSales = Number(
        allCreditSalesResult?.total ?? 0
    );

    const totalCustomerPayments = Number(
        allCustomerPaymentsResult?.total ?? 0
    );

    const outstandingBalance =
        totalCreditSales -
        totalCustomerPayments;

    // --------------------------------------------------
    // CASH & MTN MOMO
    // --------------------------------------------------

    const cashFlow = await getPaymentMethodMovement(
        "CASH",
        startDate,
        endDate
    );

    const momoFlow = await getPaymentMethodMovement(
        "MTN_MOMO",
        startDate,
        endDate
    );

    // --------------------------------------------------
// DAILY SALES PERFORMANCE
// --------------------------------------------------

const dailySalesResult = await saleRepository
    .createQueryBuilder("sale")
    .select("DATE(sale.saleDate)", "date")
    .addSelect(
        "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
        "revenue"
    )
    .where("sale.saleDate >= :startDate", {
        startDate,
    })
    .andWhere("sale.saleDate <= :endDate", {
        endDate,
    })
    .groupBy("DATE(sale.saleDate)")
    .orderBy("DATE(sale.saleDate)", "ASC")
    .getRawMany();

// DAILY COGS PERFORMANCE (grouped by sale date)
const dailyCogsResult = await saleItemRepository
    .createQueryBuilder("item")
    .innerJoin(
        Sale,
        "sale",
        "sale.id = item.sale_id"
    )
    .select("DATE(sale.saleDate)", "date")
    .addSelect(
        `COALESCE(
            SUM(
                item.quantity *
                CAST(item.unitCost AS NUMERIC)
            ),
            0
        )`,
        "cogs"
    )
    .where("sale.saleDate >= :startDate", {
        startDate,
    })
    .andWhere("sale.saleDate <= :endDate", {
        endDate,
    })
    .groupBy("DATE(sale.saleDate)")
    .orderBy("DATE(sale.saleDate)", "ASC")
    .getRawMany();

const dailyCogsMap = new Map<string, number>();

for (const row of dailyCogsResult) {
    const date = String(row.date).slice(0, 10);

    dailyCogsMap.set(
        date,
        Number(row.cogs ?? 0)
    );
}

const dailyPerformance: DailyPerformance[] =
    dailySalesResult.map((row) => {
        const date = String(row.date).slice(0, 10);
        const revenue = Number(row.revenue ?? 0);
        const costOfGoodsSold =
            dailyCogsMap.get(date) ?? 0;

        return {
            date,
            revenue: revenue.toFixed(2),
            costOfGoodsSold:
                costOfGoodsSold.toFixed(2),
            grossProfit: (
                revenue - costOfGoodsSold
            ).toFixed(2),
        };
    });
    // --------------------------------------------------
    // RECENT SALES
    // --------------------------------------------------

    const recentSales = await saleRepository.find({
    where: {
        saleDate: Between(startDate, endDate),
    },
    relations: {
        customer: true,
    },
    order: {
        saleDate: "DESC",
    },
    take: 5,
});

const topSellingProductsResult = await saleItemRepository
    .createQueryBuilder("item")
    .innerJoin("item.sale", "sale")
    .innerJoin("item.product", "product")
    .select("product.id", "productId")
    .addSelect("product.name", "productName")
    .addSelect(
        "COALESCE(SUM(item.quantity), 0)",
        "quantitySold"
    )
    .addSelect(
        "COALESCE(SUM(CAST(item.totalPrice AS NUMERIC)), 0)",
        "revenue"
    )
    .addSelect(
        `COALESCE(
            SUM(item.quantity * CAST(item.unitCost AS NUMERIC)),
            0
        )`,
        "costOfGoodsSold"
    )
    .addSelect(
        `COALESCE(
            SUM(
                CAST(item.totalPrice AS NUMERIC) -
                (item.quantity * CAST(item.unitCost AS NUMERIC))
            ),
            0
        )`,
        "grossProfit"
    )
    .where("sale.saleDate >= :startDate", { startDate })
    .andWhere("sale.saleDate <= :endDate", { endDate })
    .groupBy("product.id")
    .addGroupBy("product.name")
    .orderBy("SUM(item.quantity)", "DESC")
    .addOrderBy(
        "SUM(CAST(item.totalPrice AS NUMERIC))",
        "DESC"
    )
    .limit(5)
    .getRawMany();
    const topSellingProducts: TopSellingProduct[] =
    topSellingProductsResult.map((row) => ({
        productId: row.productId,
        productName: row.productName,
        quantitySold: Number(row.quantitySold),
        revenue: Number(row.revenue ?? 0).toFixed(2),
        costOfGoodsSold: Number(
            row.costOfGoodsSold ?? 0
        ).toFixed(2),
        grossProfit: Number(row.grossProfit ?? 0).toFixed(2),
    }));

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        sales: {
            revenue: revenue.toFixed(2),
            costOfGoodsSold:
                costOfGoodsSold.toFixed(2),
            grossProfit:
                grossProfit.toFixed(2),
            numberOfSales: Number(
                salesResult?.numberOfSales ?? 0
            ),
        },

        expenses: {
            total: totalExpenses.toFixed(2),
        },

        netProfit: netProfit.toFixed(2),

        cash: cashFlow,

        mtnMomo: momoFlow,

       credit: {
    periodCreditSales:
        Number(creditSalesResult?.total ?? 0).toFixed(2),
    periodCustomerPayments:
        Number(paymentsResult?.total ?? 0).toFixed(2),
    outstandingBalance:
        outstandingBalance.toFixed(2),
},

        stock: {
    totalProducts,
    lowStockProducts,
    outOfStockProducts,
    totalStockUnits,
    stockValue: stockValue.toFixed(2),
    },
        recentSales,
        dailyPerformance,
        topSellingProducts,
        stockAlerts,
    };
};

const getPaymentMethodMovement = async (
    paymentMethod: "CASH" | "MTN_MOMO",
    startDate: Date,
    endDate: Date
) => {
    const saleRepository = AppDataSource.getRepository(Sale);
    const customerPaymentRepository =
        AppDataSource.getRepository(CustomerPayment);
    const purchaseRepository =
        AppDataSource.getRepository(Purchase);
    const expenseRepository =
        AppDataSource.getRepository(Expense);
    const loanRepository =
        AppDataSource.getRepository(Loan);
    const loanPaymentRepository =
        AppDataSource.getRepository(LoanPayment);

    // 1. Sales received through this payment method.
    const salesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
            "total"
        )
        .where("sale.paymentMethod = :paymentMethod", {
            paymentMethod,
        })
        .andWhere("sale.saleDate >= :startDate", {
            startDate,
        })
        .andWhere("sale.saleDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    // 2. Payments received from customers who owe the business.
    const customerPaymentsResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .select(
                "COALESCE(SUM(CAST(payment.amount AS NUMERIC)), 0)",
                "total"
            )
            .where("payment.paymentMethod = :paymentMethod", {
                paymentMethod,
            })
            .andWhere("payment.paymentDate >= :startDate", {
                startDate,
            })
            .andWhere("payment.paymentDate <= :endDate", {
                endDate,
            })
            .getRawOne();

    // 3. Purchases paid using this payment method.
    const purchasesResult =
        await purchaseRepository
            .createQueryBuilder("purchase")
            .select(
                "COALESCE(SUM(CAST(purchase.totalAmount AS NUMERIC)), 0)",
                "total"
            )
            .where("purchase.paymentMethod = :paymentMethod", {
                paymentMethod,
            })
            .andWhere("purchase.purchaseDate >= :startDate", {
                startDate,
            })
            .andWhere("purchase.purchaseDate <= :endDate", {
                endDate,
            })
            .getRawOne();

    // 4. Operating expenses paid using this payment method.
    const expensesResult =
        await expenseRepository
            .createQueryBuilder("expense")
            .select(
                "COALESCE(SUM(CAST(expense.amount AS NUMERIC)), 0)",
                "total"
            )
            .where("expense.paymentMethod = :paymentMethod", {
                paymentMethod,
            })
            .andWhere("expense.expenseDate >= :startDate", {
                startDate,
            })
            .andWhere("expense.expenseDate <= :endDate", {
                endDate,
            })
            .getRawOne();

    // 5. Loans received are financing inflows, not revenue.
    const loansReceivedResult = await loanRepository
        .createQueryBuilder("loan")
        .select(
            "COALESCE(SUM(CAST(loan.amount AS NUMERIC)), 0)",
            "total"
        )
        .where("loan.paymentMethod = :paymentMethod", {
            paymentMethod:
                paymentMethod === "CASH"
                    ? LoanReceivingMethod.CASH
                    : LoanReceivingMethod.MTN_MOMO,
        })
        .andWhere("loan.loanDate >= :startDate", {
            startDate,
        })
        .andWhere("loan.loanDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    // 6. Loan repayments are financing outflows, not operating expenses.
    const loanPaymentsResult = await loanPaymentRepository
        .createQueryBuilder("payment")
        .select(
            "COALESCE(SUM(CAST(payment.amount AS NUMERIC)), 0)",
            "total"
        )
        .where("payment.paymentMethod = :paymentMethod", {
            paymentMethod:
                paymentMethod === "CASH"
                    ? LoanPaymentMethod.CASH
                    : LoanPaymentMethod.MTN_MOMO,
        })
        .andWhere("payment.paymentDate >= :startDate", {
            startDate,
        })
        .andWhere("payment.paymentDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    const sales = Number(salesResult?.total ?? 0);
    const customerPayments = Number(
        customerPaymentsResult?.total ?? 0
    );
    const purchases = Number(purchasesResult?.total ?? 0);
    const expenses = Number(expensesResult?.total ?? 0);
    const loansReceived = Number(
        loansReceivedResult?.total ?? 0
    );
    const loanPayments = Number(
        loanPaymentsResult?.total ?? 0
    );

    const totalIn =
        sales +
        customerPayments +
        loansReceived;

    const totalOut =
        purchases +
        expenses +
        loanPayments;

    return {
        totalIn: totalIn.toFixed(2),
        totalOut: totalOut.toFixed(2),
        netMovement: (totalIn - totalOut).toFixed(2),
    };
};