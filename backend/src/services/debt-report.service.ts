
import { AppDataSource } from "../config/database";

import { Customer } from "../entities/Customer";
import { CustomerPayment } from "../entities/CustomerPayment";

import {
    Sale,
    SalePaymentMethod,
} from "../entities/Sale";

import {
    Loan,
    LoanStatus,
} from "../entities/Loan";

export interface CustomerDebtReport {
    customerId: string;
    customerName: string;
    phone: string | null;
    totalCreditSales: string;
    totalPayments: string;
    outstandingBalance: string;
}

export interface LoanDebtReport {
    loanId: string;
    lender: string;
    originalAmount: string;
    totalPaid: string;
    remainingBalance: string;
    dueDate: string | null;
    status: LoanStatus;
}

export interface DebtReport {
    summary: {
        totalCustomerCredit: string;
        totalCustomerPayments: string;
        totalCustomerOutstanding: string;

        totalLoans: number;
        totalBorrowed: string;
        totalLoanPayments: string;
        totalLoanOutstanding: string;
    };

    customers: CustomerDebtReport[];
    loans: LoanDebtReport[];
}

const toCents = (value: string | number): number =>
    Math.round(Number(value) * 100);

const formatMoney = (cents: number): string =>
    (cents / 100).toFixed(2);

export async function getDebtReport(
    businessId: string
): Promise<DebtReport> {
    const customerRepository =
        AppDataSource.getRepository(Customer);

    const saleRepository =
        AppDataSource.getRepository(Sale);

    const customerPaymentRepository =
        AppDataSource.getRepository(CustomerPayment);

    const loanRepository =
        AppDataSource.getRepository(Loan);

    // --------------------------------------------------
    // 1. CUSTOMERS BELONGING TO THIS BUSINESS
    // --------------------------------------------------

    const customers = await customerRepository.find({
        where: {
            businessId,
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });

    // --------------------------------------------------
    // 2. CREDIT SALES BY CUSTOMER
    // --------------------------------------------------

    const creditSalesRows = await saleRepository
        .createQueryBuilder("sale")
        .innerJoin("sale.customer", "customer")
        .select("customer.id", "customerId")
        .addSelect(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
        )
        .where(
            "sale.businessId = :businessId",
            { businessId }
        )
        .andWhere(
            "customer.businessId = :businessId",
            { businessId }
        )
        .andWhere(
            "sale.paymentMethod = :paymentMethod",
            {
                paymentMethod:
                    SalePaymentMethod.CREDIT,
            }
        )
        .groupBy("customer.id")
        .getRawMany<{
            customerId: string;
            total: string;
        }>();

    const creditSalesMap = new Map<string, number>();

    for (const row of creditSalesRows) {
        creditSalesMap.set(
            row.customerId,
            toCents(row.total)
        );
    }

    // --------------------------------------------------
    // 3. CUSTOMER PAYMENTS
    // --------------------------------------------------

    const paymentRows = await customerPaymentRepository
        .createQueryBuilder("payment")
        .innerJoin("payment.customer", "customer")
        .select("customer.id", "customerId")
        .addSelect(
            "COALESCE(SUM(payment.amount), 0)",
            "total"
        )
        .where(
            "customer.businessId = :businessId",
            { businessId }
        )
        .groupBy("customer.id")
        .getRawMany<{
            customerId: string;
            total: string;
        }>();

    const paymentMap = new Map<string, number>();

    for (const row of paymentRows) {
        paymentMap.set(
            row.customerId,
            toCents(row.total)
        );
    }

    // --------------------------------------------------
    // 4. CUSTOMER DEBT REPORT
    // --------------------------------------------------

    const customerReports: CustomerDebtReport[] =
        customers.map((customer) => {
            const creditCents =
                creditSalesMap.get(customer.id) ?? 0;

            const paymentCents =
                paymentMap.get(customer.id) ?? 0;

            const outstandingCents =
                creditCents - paymentCents;

            return {
                customerId: customer.id,
                customerName: customer.name,
                phone: customer.phone,
                totalCreditSales:
                    formatMoney(creditCents),
                totalPayments:
                    formatMoney(paymentCents),
                outstandingBalance:
                    formatMoney(outstandingCents),
            };
        });

    // --------------------------------------------------
    // 5. BUSINESS LOANS
    // --------------------------------------------------

    const loans = await loanRepository.find({
        where: {
            businessId,
        },
        order: {
            loanDate: "DESC",
        },
    });

    const loanReports: LoanDebtReport[] =
        loans.map((loan) => {
            const originalAmountCents =
                toCents(loan.amount);

            const totalPaidCents =
                toCents(loan.totalPaid);

            const remainingBalanceCents =
                originalAmountCents - totalPaidCents;

            return {
                loanId: loan.id,
                lender: loan.lender,

                originalAmount:
                    formatMoney(originalAmountCents),

                totalPaid:
                    formatMoney(totalPaidCents),

                remainingBalance:
                    formatMoney(remainingBalanceCents),

                dueDate: loan.dueDate,
                status: loan.status,
            };
        });

    // --------------------------------------------------
    // 6. SUMMARY TOTALS
    // --------------------------------------------------

    const customerTotals = customerReports.reduce(
        (totals, customer) => {
            totals.credit +=
                toCents(customer.totalCreditSales);

            totals.payments +=
                toCents(customer.totalPayments);

            totals.outstanding +=
                toCents(customer.outstandingBalance);

            return totals;
        },
        {
            credit: 0,
            payments: 0,
            outstanding: 0,
        }
    );

    const loanTotals = loanReports.reduce(
        (totals, loan) => {
            totals.borrowed +=
                toCents(loan.originalAmount);

            totals.paid +=
                toCents(loan.totalPaid);

            totals.outstanding +=
                toCents(loan.remainingBalance);

            return totals;
        },
        {
            borrowed: 0,
            paid: 0,
            outstanding: 0,
        }
    );

    // --------------------------------------------------
    // 7. FINAL RESPONSE
    // --------------------------------------------------

    return {
        summary: {
            totalCustomerCredit:
                formatMoney(customerTotals.credit),

            totalCustomerPayments:
                formatMoney(customerTotals.payments),

            totalCustomerOutstanding:
                formatMoney(customerTotals.outstanding),

            totalLoans: loanReports.length,

            totalBorrowed:
                formatMoney(loanTotals.borrowed),

            totalLoanPayments:
                formatMoney(loanTotals.paid),

            totalLoanOutstanding:
                formatMoney(loanTotals.outstanding),
        },

        customers: customerReports,
        loans: loanReports,
    };
}
