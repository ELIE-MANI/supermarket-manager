import { AppDataSource } from "../config/database";

import {
    Loan,
    LoanStatus,
    LoanReceivingMethod,
} from "../entities/Loan";

import {
    LoanPayment,
    LoanPaymentMethod,
} from "../entities/LoanPayment";

export interface CreateLoanInput {
    lender: string;
    amount: string;
    paymentMethod: LoanReceivingMethod;
    dueDate?: string;
    loanDate?: string;
    notes?: string;
}

export interface CreateLoanPaymentInput {
    loanId: string;
    amount: string;
    paymentMethod: LoanPaymentMethod;
    paymentDate?: string;
    notes?: string;
}

export async function createLoan(
    input: CreateLoanInput
) {
    const lender = input.lender?.trim();

    if (!lender) {
        throw new Error("Lender is required");
    }

    const amount = Number(input.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error(
            "Loan amount must be greater than 0"
        );
    }

    if (
        !Object.values(LoanReceivingMethod).includes(
            input.paymentMethod
        )
    ) {
        throw new Error(
            "Invalid loan receiving payment method"
        );
    }

    const loanRepository =
        AppDataSource.getRepository(Loan);

    const loan = loanRepository.create({
        lender,
        amount: amount.toFixed(2),
        paymentMethod: input.paymentMethod,
        totalPaid: "0.00",
        dueDate: input.dueDate ?? null,
        loanDate: input.loanDate
            ? new Date(input.loanDate)
            : new Date(),
        notes: input.notes?.trim() || null,
        status: LoanStatus.ACTIVE,
    });

    return loanRepository.save(loan);
}

export async function getLoans() {
    const loanRepository =
        AppDataSource.getRepository(Loan);

    const loans = await loanRepository.find({
        order: {
            loanDate: "DESC",
        },
    });

    return loans.map((loan) => ({
        ...loan,
        remainingBalance: (
            Number(loan.amount) -
            Number(loan.totalPaid)
        ).toFixed(2),
    }));
}

export async function getLoanById(
    loanId: string
) {
    const loanRepository =
        AppDataSource.getRepository(Loan);

    const loan = await loanRepository.findOne({
        where: {
            id: loanId,
        },
    });

    if (!loan) {
        throw new Error("Loan not found");
    }

    const remainingBalance = (
        Number(loan.amount) -
        Number(loan.totalPaid)
    ).toFixed(2);

    return {
        loan,
        remainingBalance,
    };
}

export async function recordLoanPayment(
    input: CreateLoanPaymentInput
) {
    const amount = Number(input.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error(
            "Payment amount must be greater than 0"
        );
    }

    if (!input.loanId) {
        throw new Error("Loan ID is required");
    }

    if (
        !Object.values(LoanPaymentMethod).includes(
            input.paymentMethod
        )
    ) {
        throw new Error(
            "Invalid loan payment method"
        );
    }

    return AppDataSource.transaction(async (manager) => {
        const loan = await manager.findOne(Loan, {
            where: {
                id: input.loanId,
            },
        });

        if (!loan) {
            throw new Error("Loan not found");
        }

        if (loan.status === LoanStatus.PAID) {
            throw new Error(
                "This loan has already been paid"
            );
        }

        const currentBalance =
            Number(loan.amount) -
            Number(loan.totalPaid);

        if (amount > currentBalance) {
            throw new Error(
                `Payment exceeds remaining loan balance of ${currentBalance.toFixed(2)}`
            );
        }

        const newTotalPaid =
            Number(loan.totalPaid) + amount;

        const newBalance =
            Number(loan.amount) - newTotalPaid;

        const payment = manager.create(LoanPayment, {
            loan,
            amount: amount.toFixed(2),
            paymentMethod: input.paymentMethod,
            paymentDate: input.paymentDate
                ? new Date(input.paymentDate)
                : new Date(),
            notes: input.notes?.trim() || null,
        });

        await manager.save(payment);

        loan.totalPaid =
            newTotalPaid.toFixed(2);

        loan.status =
            newBalance === 0
                ? LoanStatus.PAID
                : LoanStatus.ACTIVE;

        await manager.save(loan);

        return {
            payment,
            loan,
            remainingBalance: newBalance.toFixed(2),
        };
    });
}
export async function getLoanPayments(
    loanId: string
) {
    const loanRepository =
        AppDataSource.getRepository(Loan);

    const loan = await loanRepository.findOne({
        where: {
            id: loanId,
        },
    });

    if (!loan) {
        throw new Error("Loan not found");
    }

    const paymentRepository =
        AppDataSource.getRepository(LoanPayment);

    return paymentRepository.find({
        where: {
            loan: {
                id: loanId,
            },
        },
        order: {
            paymentDate: "DESC",
        },
    });
}