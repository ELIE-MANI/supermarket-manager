
import { validate as isUuid } from "uuid";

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
    amount: string | number;
    paymentMethod: LoanReceivingMethod;
    dueDate?: string;
    loanDate?: string;
    notes?: string;
}

export interface CreateLoanPaymentInput {
    loanId: string;
    amount: string | number;
    paymentMethod: LoanPaymentMethod;
    paymentDate?: string;
    notes?: string;
}

export class LoanValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "LoanValidationError";
    }
}

export class LoanNotFoundError extends Error {
    constructor() {
        super("Loan not found");
        this.name = "LoanNotFoundError";
    }
}

function parseMoney(value: unknown, label: string): number {
    if (
        (typeof value !== "string" && typeof value !== "number") ||
        (typeof value === "string" && !value.trim())
    ) {
        throw new LoanValidationError(
            `${label} must be a valid positive number`
        );
    }

    const amount = Number(value);

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 9999999999.99
    ) {
        throw new LoanValidationError(
            `${label} must be a valid positive number`
        );
    }

    const cents = Math.round(amount * 100);

    if (cents <= 0 || !Number.isSafeInteger(cents)) {
        throw new LoanValidationError(
            `${label} must be at least 0.01`
        );
    }

    return cents;
}

function money(cents: number): string {
    return (cents / 100).toFixed(2);
}

function parseOptionalDate(
    value: unknown,
    label: string
): Date | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }

    if (typeof value !== "string" || !value.trim()) {
        throw new LoanValidationError(
            `${label} must be a valid date string`
        );
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new LoanValidationError(`Invalid ${label}`);
    }

    return date;
}

function parseOptionalDueDate(value: unknown): string | null {
    if (value === undefined || value === null) {
        return null;
    }

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw new LoanValidationError(
            "Due date must use YYYY-MM-DD format"
        );
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        throw new LoanValidationError("Invalid due date");
    }

    return value;
}

function parseNotes(value: unknown): string | null {
    if (value === undefined || value === null) {
        return null;
    }

    if (typeof value !== "string") {
        throw new LoanValidationError("Notes must be a string");
    }

    return value.trim() || null;
}

export async function createLoan(
    businessId: string,
    input: CreateLoanInput
) {
    if (
        !input ||
        typeof input.lender !== "string" ||
        !input.lender.trim()
    ) {
        throw new LoanValidationError("Lender is required");
    }

    const lender = input.lender.trim();

    if (lender.length > 150) {
        throw new LoanValidationError(
            "Lender must not exceed 150 characters"
        );
    }

    const amountCents = parseMoney(input.amount, "Loan amount");

    if (
        !Object.values(LoanReceivingMethod).includes(
            input.paymentMethod
        )
    ) {
        throw new LoanValidationError(
            "Invalid loan receiving payment method"
        );
    }

    const dueDate = parseOptionalDueDate(input.dueDate);
    const loanDate = parseOptionalDate(input.loanDate, "loan date");
    const notes = parseNotes(input.notes);

    const loan = AppDataSource.getRepository(Loan).create({
        businessId,
        lender,
        amount: money(amountCents),
        paymentMethod: input.paymentMethod,
        totalPaid: "0.00",
        dueDate,
        loanDate: loanDate ?? new Date(),
        notes,
        status: LoanStatus.ACTIVE,
    });

    return AppDataSource.getRepository(Loan).save(loan);
}

export async function getLoans(businessId: string) {
    const loans = await AppDataSource.getRepository(Loan).find({
        where: {
            businessId,
        },
        order: {
            loanDate: "DESC",
        },
    });

    return loans.map((loan) => ({
        ...loan,
        remainingBalance: money(
            Math.round(Number(loan.amount) * 100) -
            Math.round(Number(loan.totalPaid) * 100)
        ),
    }));
}

export async function getLoanById(
    businessId: string,
    loanId: string
) {
    const loan = await AppDataSource.getRepository(Loan).findOne({
        where: {
            id: loanId,
            businessId,
        },
    });

    if (!loan) {
        throw new LoanNotFoundError();
    }

    return {
        loan,
        remainingBalance: money(
            Math.round(Number(loan.amount) * 100) -
            Math.round(Number(loan.totalPaid) * 100)
        ),
    };
}

export async function recordLoanPayment(
    businessId: string,
    input: CreateLoanPaymentInput
) {
    if (!input || !isUuid(input.loanId)) {
        throw new LoanValidationError(
            "A valid loan ID is required"
        );
    }

    const amountCents = parseMoney(
        input.amount,
        "Payment amount"
    );

    if (
        !Object.values(LoanPaymentMethod).includes(
            input.paymentMethod
        )
    ) {
        throw new LoanValidationError(
            "Invalid loan payment method"
        );
    }

    const paymentDate = parseOptionalDate(
        input.paymentDate,
        "payment date"
    );

    const notes = parseNotes(input.notes);

    return AppDataSource.transaction(async (manager) => {
        // Serialize repayments for the same loan.
        const loan = await manager.findOne(Loan, {
            where: {
                id: input.loanId,
                businessId,
            },
            lock: {
                mode: "pessimistic_write",
            },
        });

        if (!loan) {
            throw new LoanNotFoundError();
        }

        if (loan.status === LoanStatus.PAID) {
            throw new LoanValidationError(
                "This loan has already been paid"
            );
        }

        const loanAmountCents = Math.round(
            Number(loan.amount) * 100
        );

        const totalPaidCents = Math.round(
            Number(loan.totalPaid) * 100
        );

        const remainingCents =
            loanAmountCents - totalPaidCents;

        if (amountCents > remainingCents) {
            throw new LoanValidationError(
                `Payment exceeds remaining loan balance of ${money(remainingCents)}`
            );
        }

        const newTotalPaidCents =
            totalPaidCents + amountCents;

        const newRemainingCents =
            loanAmountCents - newTotalPaidCents;

        const payment = manager.create(LoanPayment, {
            loan,
            amount: money(amountCents),
            paymentMethod: input.paymentMethod,
            paymentDate: paymentDate ?? new Date(),
            notes,
        });

        await manager.save(LoanPayment, payment);

        loan.totalPaid = money(newTotalPaidCents);

        loan.status =
            newRemainingCents === 0
                ? LoanStatus.PAID
                : LoanStatus.ACTIVE;

        await manager.save(Loan, loan);

        return {
            payment,
            loan,
            remainingBalance: money(newRemainingCents),
        };
    });
}

export async function getLoanPayments(
    businessId: string,
    loanId: string
) {
    const loan = await AppDataSource.getRepository(Loan).findOne({
        where: {
            id: loanId,
            businessId,
        },
    });

    if (!loan) {
        throw new LoanNotFoundError();
    }

    return AppDataSource.getRepository(LoanPayment).find({
        where: {
            loan: {
                id: loanId,
                businessId,
            },
        },
        order: {
            paymentDate: "DESC",
        },
    });
}
