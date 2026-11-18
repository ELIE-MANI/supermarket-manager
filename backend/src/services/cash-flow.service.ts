
import { AppDataSource } from "../config/database";
import { Sale, SalePaymentMethod } from "../entities/Sale";
import { CustomerPayment } from "../entities/CustomerPayment";
import { Purchase } from "../entities/Purchase";
import { Expense } from "../entities/Expense";
import { Loan } from "../entities/Loan";
import { LoanPayment } from "../entities/LoanPayment";

export interface CashFlowSummary {
    period: {
        startDate: string;
        endDate: string;
    };
    cash: PaymentMovement;
    mtnMomo: PaymentMovement;
}

export interface PaymentMovement {
    sales: string;
    customerPayments: string;
    loansReceived: string;
    purchases: string;
    expenses: string;
    loanPayments: string;
    totalIn: string;
    totalOut: string;
    netMovement: string;
}

export class CashFlowValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "CashFlowValidationError";
    }
}

export function parseFinancialDateRange(
    startDateInput: string,
    endDateInput: string
) {
    const pattern = /^\d{4}-\d{2}-\d{2}$/;

    function parseDate(value: string): Date {
        if (!pattern.test(value)) {
            throw new CashFlowValidationError(
                "Dates must use YYYY-MM-DD format"
            );
        }

        const date = new Date(`${value}T00:00:00.000Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value
        ) {
            throw new CashFlowValidationError("Invalid date");
        }

        return date;
    }

    const startDate = parseDate(startDateInput);
    const endDay = parseDate(endDateInput);

    if (startDate > endDay) {
        throw new CashFlowValidationError(
            "Start date cannot be after end date"
        );
    }

    // Half-open interval: start inclusive, next day exclusive.
    const endExclusive = new Date(
        endDay.getTime() + 24 * 60 * 60 * 1000
    );

    return { startDate, endExclusive };
}

type Method = "CASH" | "MTN_MOMO";

async function getMovement(
    businessId: string,
    method: Method,
    startDate: Date,
    endExclusive: Date
): Promise<PaymentMovement> {
    const dateParams = { startDate, endExclusive };

    const salesQuery = AppDataSource
        .getRepository(Sale)
        .createQueryBuilder("sale")
        .select("COALESCE(SUM(sale.totalAmount), 0)", "total")
        .where("sale.businessId = :businessId", { businessId })
        .andWhere("sale.paymentMethod = :method", { method })
        .andWhere("sale.saleDate >= :startDate", dateParams)
        .andWhere("sale.saleDate < :endExclusive", dateParams);

    const customerPaymentsQuery = AppDataSource
        .getRepository(CustomerPayment)
        .createQueryBuilder("payment")
        .innerJoin("payment.customer", "customer")
        .select("COALESCE(SUM(payment.amount), 0)", "total")
        .where("customer.businessId = :businessId", { businessId })
        .andWhere("payment.paymentMethod = :method", { method })
        .andWhere("payment.paymentDate >= :startDate", dateParams)
        .andWhere("payment.paymentDate < :endExclusive", dateParams);

    const loansQuery = AppDataSource
        .getRepository(Loan)
        .createQueryBuilder("loan")
        .select("COALESCE(SUM(loan.amount), 0)", "total")
        .where("loan.businessId = :businessId", { businessId })
        .andWhere("loan.paymentMethod = :method", { method })
        .andWhere("loan.loanDate >= :startDate", dateParams)
        .andWhere("loan.loanDate < :endExclusive", dateParams);

    const purchasesQuery = AppDataSource
        .getRepository(Purchase)
        .createQueryBuilder("purchase")
        .select("COALESCE(SUM(purchase.totalAmount), 0)", "total")
        .where("purchase.businessId = :businessId", { businessId })
        .andWhere("purchase.paymentMethod = :method", { method })
        .andWhere("purchase.purchaseDate >= :startDate", dateParams)
        .andWhere("purchase.purchaseDate < :endExclusive", dateParams);

    const expensesQuery = AppDataSource
        .getRepository(Expense)
        .createQueryBuilder("expense")
        .select("COALESCE(SUM(expense.amount), 0)", "total")
        .where("expense.businessId = :businessId", { businessId })
        .andWhere("expense.paymentMethod = :method", { method })
        .andWhere("expense.expenseDate >= :startDate", dateParams)
        .andWhere("expense.expenseDate < :endExclusive", dateParams);

    const loanPaymentsQuery = AppDataSource
        .getRepository(LoanPayment)
        .createQueryBuilder("payment")
        .innerJoin("payment.loan", "loan")
        .select("COALESCE(SUM(payment.amount), 0)", "total")
        .where("loan.businessId = :businessId", { businessId })
        .andWhere("payment.paymentMethod = :method", { method })
        .andWhere("payment.paymentDate >= :startDate", dateParams)
        .andWhere("payment.paymentDate < :endExclusive", dateParams);

    const [
        salesResult,
        customerPaymentsResult,
        loansResult,
        purchasesResult,
        expensesResult,
        loanPaymentsResult,
    ] = await Promise.all([
        salesQuery.getRawOne(),
        customerPaymentsQuery.getRawOne(),
        loansQuery.getRawOne(),
        purchasesQuery.getRawOne(),
        expensesQuery.getRawOne(),
        loanPaymentsQuery.getRawOne(),
    ]);

    // Integer cents prevent rounding drift in totals.
    const cents = (result: { total?: string } | undefined) =>
        Math.round(Number(result?.total ?? 0) * 100);

    const sales = cents(salesResult);
    const customerPayments = cents(customerPaymentsResult);
    const loansReceived = cents(loansResult);
    const purchases = cents(purchasesResult);
    const expenses = cents(expensesResult);
    const loanPayments = cents(loanPaymentsResult);

    const totalIn =
        sales + customerPayments + loansReceived;

    const totalOut =
        purchases + expenses + loanPayments;

    const money = (value: number) =>
        (value / 100).toFixed(2);

    return {
        sales: money(sales),
        customerPayments: money(customerPayments),
        loansReceived: money(loansReceived),
        purchases: money(purchases),
        expenses: money(expenses),
        loanPayments: money(loanPayments),
        totalIn: money(totalIn),
        totalOut: money(totalOut),
        netMovement: money(totalIn - totalOut),
    };
}

export const getCashFlowSummary = async (
    businessId: string,
    startDateInput: string,
    endDateInput: string
): Promise<CashFlowSummary> => {
    const { startDate, endExclusive } =
        parseFinancialDateRange(startDateInput, endDateInput);

    const [cash, mtnMomo] = await Promise.all([
        getMovement(
            businessId,
            SalePaymentMethod.CASH,
            startDate,
            endExclusive
        ),
        getMovement(
            businessId,
            SalePaymentMethod.MTN_MOMO,
            startDate,
            endExclusive
        ),
    ]);

    return {
        period: {
            startDate: startDateInput,
            endDate: endDateInput,
        },
        cash,
        mtnMomo,
    };
};
