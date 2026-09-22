import { AppDataSource } from "../config/database";

import { Customer } from "../entities/Customer";
import { CustomerPayment } from "../entities/CustomerPayment";
import { Sale } from "../entities/Sale";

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

export async function getDebtReport(): Promise<DebtReport> {
    const customerRepository =
        AppDataSource.getRepository(Customer);

    const saleRepository =
        AppDataSource.getRepository(Sale);

    const customerPaymentRepository =
        AppDataSource.getRepository(CustomerPayment);

    const loanRepository =
        AppDataSource.getRepository(Loan);

    const customers =
        await customerRepository.find({
            where: {
                isActive: true,
            },
            order: {
                name: "ASC",
            },
        });

    const customerReports: CustomerDebtReport[] = [];

    for (const customer of customers) {
        const creditSalesResult =
            await saleRepository
                .createQueryBuilder("sale")
                .select(
                    "COALESCE(SUM(sale.totalAmount), 0)",
                    "total"
                )
                .where(
                    "sale.customer_id = :customerId",
                    {
                        customerId: customer.id,
                    }
                )
                .andWhere(
                    "sale.paymentMethod = :paymentMethod",
                    {
                        paymentMethod: "CREDIT",
                    }
                )
                .getRawOne();

        const paymentsResult =
            await customerPaymentRepository
                .createQueryBuilder("payment")
                .select(
                    "COALESCE(SUM(payment.amount), 0)",
                    "total"
                )
                .where(
                    "payment.customer_id = :customerId",
                    {
                        customerId: customer.id,
                    }
                )
                .getRawOne();

        const totalCreditSales =
            Number(
                creditSalesResult?.total ?? 0
            );

        const totalPayments =
            Number(
                paymentsResult?.total ?? 0
            );

        const outstandingBalance =
            totalCreditSales - totalPayments;

        customerReports.push({
            customerId: customer.id,
            customerName: customer.name,
            phone: customer.phone,

            totalCreditSales:
                totalCreditSales.toFixed(2),

            totalPayments:
                totalPayments.toFixed(2),

            outstandingBalance:
                outstandingBalance.toFixed(2),
        });
    }

    const loans =
        await loanRepository.find({
            order: {
                loanDate: "DESC",
            },
        });

    const loanReports: LoanDebtReport[] =
        loans.map((loan) => {
            const originalAmount =
                Number(loan.amount);

            const totalPaid =
                Number(loan.totalPaid);

            const remainingBalance =
                originalAmount - totalPaid;

            return {
                loanId: loan.id,
                lender: loan.lender,

                originalAmount:
                    originalAmount.toFixed(2),

                totalPaid:
                    totalPaid.toFixed(2),

                remainingBalance:
                    remainingBalance.toFixed(2),

                dueDate: loan.dueDate,

                status: loan.status,
            };
        });

    const totalCustomerCredit =
        customerReports.reduce(
            (total, customer) =>
                total +
                Number(customer.totalCreditSales),
            0
        );

    const totalCustomerPayments =
        customerReports.reduce(
            (total, customer) =>
                total +
                Number(customer.totalPayments),
            0
        );

    const totalCustomerOutstanding =
        customerReports.reduce(
            (total, customer) =>
                total +
                Number(customer.outstandingBalance),
            0
        );

    const totalBorrowed =
        loanReports.reduce(
            (total, loan) =>
                total +
                Number(loan.originalAmount),
            0
        );

    const totalLoanPayments =
        loanReports.reduce(
            (total, loan) =>
                total +
                Number(loan.totalPaid),
            0
        );

    const totalLoanOutstanding =
        loanReports.reduce(
            (total, loan) =>
                total +
                Number(loan.remainingBalance),
            0
        );

    return {
        summary: {
            totalCustomerCredit:
                totalCustomerCredit.toFixed(2),

            totalCustomerPayments:
                totalCustomerPayments.toFixed(2),

            totalCustomerOutstanding:
                totalCustomerOutstanding.toFixed(2),

            totalLoans:
                loanReports.length,

            totalBorrowed:
                totalBorrowed.toFixed(2),

            totalLoanPayments:
                totalLoanPayments.toFixed(2),

            totalLoanOutstanding:
                totalLoanOutstanding.toFixed(2),
        },

        customers: customerReports,

        loans: loanReports,
    };
}
