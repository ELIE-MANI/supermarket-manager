import { AppDataSource } from "../config/database";
import {
    Sale,
    SalePaymentMethod,
} from "../entities/Sale";
import {
    CustomerPayment,
    CustomerPaymentMethod,
} from "../entities/CustomerPayment";
import {
    Purchase,
    PaymentMethod,
} from "../entities/Purchase";
import {
    Expense,
    ExpensePaymentMethod,
} from "../entities/Expense";

export interface CashFlowSummary {
    period: {
        startDate: string;
        endDate: string;
    };

    cash: {
        sales: string;
        customerPayments: string;
        purchases: string;
        expenses: string;
        totalIn: string;
        totalOut: string;
        netMovement: string;
    };

    mtnMomo: {
        sales: string;
        customerPayments: string;
        purchases: string;
        expenses: string;
        totalIn: string;
        totalOut: string;
        netMovement: string;
    };
}

export const getCashFlowSummary = async (
    startDateInput: string,
    endDateInput: string
): Promise<CashFlowSummary> => {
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
        throw new Error("Start date cannot be after end date");
    }

    const saleRepository = AppDataSource.getRepository(Sale);
    const customerPaymentRepository =
        AppDataSource.getRepository(CustomerPayment);
    const purchaseRepository =
        AppDataSource.getRepository(Purchase);
    const expenseRepository =
        AppDataSource.getRepository(Expense);

    const salesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            `COALESCE(
                SUM(CAST(sale.totalAmount AS NUMERIC)),
                0
            )`,
            "total"
        )
        .where("sale.paymentMethod = :paymentMethod", {
            paymentMethod: SalePaymentMethod.CASH,
        })
        .andWhere("sale.saleDate >= :startDate", {
            startDate,
        })
        .andWhere("sale.saleDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    const momoSalesResult = await saleRepository
        .createQueryBuilder("sale")
        .select(
            `COALESCE(
                SUM(CAST(sale.totalAmount AS NUMERIC)),
                0
            )`,
            "total"
        )
        .where("sale.paymentMethod = :paymentMethod", {
            paymentMethod: SalePaymentMethod.MTN_MOMO,
        })
        .andWhere("sale.saleDate >= :startDate", {
            startDate,
        })
        .andWhere("sale.saleDate <= :endDate", {
            endDate,
        })
        .getRawOne();

    const customerCashResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .select(
                `COALESCE(
                    SUM(CAST(payment.amount AS NUMERIC)),
                    0
                )`,
                "total"
            )
            .where(
                "payment.paymentMethod = :paymentMethod",
                {
                    paymentMethod:
                        CustomerPaymentMethod.CASH,
                }
            )
            .andWhere(
                "payment.paymentDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "payment.paymentDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

    const customerMomoResult =
        await customerPaymentRepository
            .createQueryBuilder("payment")
            .select(
                `COALESCE(
                    SUM(CAST(payment.amount AS NUMERIC)),
                    0
                )`,
                "total"
            )
            .where(
                "payment.paymentMethod = :paymentMethod",
                {
                    paymentMethod:
                        CustomerPaymentMethod.MTN_MOMO,
                }
            )
            .andWhere(
                "payment.paymentDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "payment.paymentDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

    const cashPurchasesResult =
        await purchaseRepository
            .createQueryBuilder("purchase")
            .select(
                `COALESCE(
                    SUM(CAST(purchase.totalAmount AS NUMERIC)),
                    0
                )`,
                "total"
            )
            .where(
                "purchase.paymentMethod = :paymentMethod",
                {
                    paymentMethod:
                        PaymentMethod.CASH,
                }
            )
            .andWhere(
                "purchase.purchaseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "purchase.purchaseDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

    const momoPurchasesResult =
        await purchaseRepository
            .createQueryBuilder("purchase")
            .select(
                `COALESCE(
                    SUM(CAST(purchase.totalAmount AS NUMERIC)),
                    0
                )`,
                "total"
            )
            .where(
                "purchase.paymentMethod = :paymentMethod",
                {
                    paymentMethod:
                        PaymentMethod.MTN_MOMO,
                }
            )
            .andWhere(
                "purchase.purchaseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "purchase.purchaseDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

    const cashExpensesResult =
        await expenseRepository
            .createQueryBuilder("expense")
            .select(
                `COALESCE(
                    SUM(CAST(expense.amount AS NUMERIC)),
                    0
                )`,
                "total"
            )
            .where(
                "expense.paymentMethod = :paymentMethod",
                {
                    paymentMethod:
                        ExpensePaymentMethod.CASH,
                }
            )
            .andWhere(
                "expense.expenseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "expense.expenseDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

    const momoExpensesResult =
        await expenseRepository
            .createQueryBuilder("expense")
            .select(
                `COALESCE(
                    SUM(CAST(expense.amount AS NUMERIC)),
                    0
                )`,
                "total"
            )
            .where(
                "expense.paymentMethod = :paymentMethod",
                {
                    paymentMethod:
                        ExpensePaymentMethod.MTN_MOMO,
                }
            )
            .andWhere(
                "expense.expenseDate >= :startDate",
                {
                    startDate,
                }
            )
            .andWhere(
                "expense.expenseDate <= :endDate",
                {
                    endDate,
                }
            )
            .getRawOne();

    const cashSales = Number(salesResult?.total ?? 0);
    const momoSales = Number(
        momoSalesResult?.total ?? 0
    );

    const cashCustomerPayments = Number(
        customerCashResult?.total ?? 0
    );

    const momoCustomerPayments = Number(
        customerMomoResult?.total ?? 0
    );

    const cashPurchases = Number(
        cashPurchasesResult?.total ?? 0
    );

    const momoPurchases = Number(
        momoPurchasesResult?.total ?? 0
    );

    const cashExpenses = Number(
        cashExpensesResult?.total ?? 0
    );

    const momoExpenses = Number(
        momoExpensesResult?.total ?? 0
    );

    const cashTotalIn =
        cashSales + cashCustomerPayments;

    const cashTotalOut =
        cashPurchases + cashExpenses;

    const momoTotalIn =
        momoSales + momoCustomerPayments;

    const momoTotalOut =
        momoPurchases + momoExpenses;

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

        cash: {
            sales: cashSales.toFixed(2),
            customerPayments:
                cashCustomerPayments.toFixed(2),
            purchases: cashPurchases.toFixed(2),
            expenses: cashExpenses.toFixed(2),
            totalIn: cashTotalIn.toFixed(2),
            totalOut: cashTotalOut.toFixed(2),
            netMovement: (
                cashTotalIn - cashTotalOut
            ).toFixed(2),
        },

        mtnMomo: {
            sales: momoSales.toFixed(2),
            customerPayments:
                momoCustomerPayments.toFixed(2),
            purchases: momoPurchases.toFixed(2),
            expenses: momoExpenses.toFixed(2),
            totalIn: momoTotalIn.toFixed(2),
            totalOut: momoTotalOut.toFixed(2),
            netMovement: (
                momoTotalIn - momoTotalOut
            ).toFixed(2),
        },
    };
};