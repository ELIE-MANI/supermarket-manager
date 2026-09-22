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
import {
    Loan,
    LoanReceivingMethod,
} from "../entities/Loan";
import {
    LoanPayment,
    LoanPaymentMethod,
} from "../entities/LoanPayment";

export interface CashFlowSummary {
    period: {
        startDate: string;
        endDate: string;
    };

   cash: {
    sales: string;
    customerPayments: string;
    loansReceived: string;
    purchases: string;
    expenses: string;
    loanPayments: string;
    totalIn: string;
    totalOut: string;
    netMovement: string;
};

    mtnMomo: {
    sales: string;
    customerPayments: string;
    loansReceived: string;
    purchases: string;
    expenses: string;
    loanPayments: string;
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
    const loanRepository = AppDataSource.getRepository(Loan);

    const loanPaymentRepository =
        AppDataSource.getRepository(LoanPayment);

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

   const cashLoansResult =
    await loanRepository
        .createQueryBuilder("loan")
        .select(
            `COALESCE(
                SUM(CAST(loan.amount AS NUMERIC)),
                0
            )`,
            "total"
        )
        .where(
            "loan.paymentMethod = :paymentMethod",
            {
                paymentMethod:
                    LoanReceivingMethod.CASH,
            }
        )
        .andWhere(
            "loan.loanDate >= :startDate",
            {
                startDate,
            }
        )
        .andWhere(
            "loan.loanDate <= :endDate",
            {
                endDate,
            }
        )
        .getRawOne();

const momoLoansResult =
    await loanRepository
        .createQueryBuilder("loan")
        .select(
            `COALESCE(
                SUM(CAST(loan.amount AS NUMERIC)),
                0
            )`,
            "total"
        )
        .where(
            "loan.paymentMethod = :paymentMethod",
            {
                paymentMethod:
                    LoanReceivingMethod.MTN_MOMO,
            }
        )
        .andWhere(
            "loan.loanDate >= :startDate",
            {
                startDate,
            }
        )
        .andWhere(
            "loan.loanDate <= :endDate",
            {
                endDate,
            }
        )
        .getRawOne();

        const cashLoanPaymentsResult =
    await loanPaymentRepository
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
                    LoanPaymentMethod.CASH,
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

const momoLoanPaymentsResult =
    await loanPaymentRepository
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
                    LoanPaymentMethod.MTN_MOMO,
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

    const cashLoansReceived = Number(
    cashLoansResult?.total ?? 0
);

        const momoLoansReceived = Number(
        momoLoansResult?.total ?? 0
        );

        const cashLoanPayments = Number(
        cashLoanPaymentsResult?.total ?? 0
        );

        const momoLoanPayments = Number(
        momoLoanPaymentsResult?.total ?? 0
        );
   const cashTotalIn =
    cashSales +
    cashCustomerPayments +
    cashLoansReceived;

    const cashTotalOut =
    cashPurchases +
    cashExpenses +
    cashLoanPayments;

    const momoTotalIn =
    momoSales +
    momoCustomerPayments +
    momoLoansReceived;

    const momoTotalOut =
    momoPurchases +
    momoExpenses +
    momoLoanPayments;

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },

      cash: {
            sales: cashSales.toFixed(2),
            customerPayments:
                cashCustomerPayments.toFixed(2),

            loansReceived:
            cashLoansReceived.toFixed(2),

            purchases: cashPurchases.toFixed(2),
            expenses: cashExpenses.toFixed(2),

            loanPayments:
            cashLoanPayments.toFixed(2),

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

            loansReceived:
            momoLoansReceived.toFixed(2),

            purchases: momoPurchases.toFixed(2),
            expenses: momoExpenses.toFixed(2),

            loanPayments:
            momoLoanPayments.toFixed(2),

            totalIn: momoTotalIn.toFixed(2),
            totalOut: momoTotalOut.toFixed(2),
            netMovement: (
                momoTotalIn - momoTotalOut
            ).toFixed(2),
        },
    };
};