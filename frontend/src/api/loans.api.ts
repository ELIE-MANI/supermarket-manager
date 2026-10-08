import apiClient from "./client";

export type LoanStatus = "ACTIVE" | "PAID";

export type LoanReceivingMethod =
    | "CASH"
    | "MTN_MOMO";

export type LoanPaymentMethod =
    | "CASH"
    | "MTN_MOMO";

export interface Loan {
    id: string;
    lender: string;
    amount: number;
    totalPaid: number;
    remainingBalance: number;
    paymentMethod: LoanReceivingMethod;
    dueDate: string | null;
    status: LoanStatus;
    loanDate: string;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateLoanInput {
    lender: string;
    amount: number;
    paymentMethod: LoanReceivingMethod;
    dueDate?: string;
    loanDate?: string;
    notes?: string;
}

export interface LoanPayment {
    id: string;
    amount: number;
    paymentMethod: LoanPaymentMethod;
    paymentDate: string;
    notes: string | null;
    createdAt: string;
}

export interface CreateLoanPaymentInput {
    loanId: string;
    amount: number;
    paymentMethod: LoanPaymentMethod;
    paymentDate?: string;
    notes?: string;
}
export interface LoanPaymentHistory {
    id: string;
    amount: number;
    paymentMethod: LoanPaymentMethod;
    paymentDate: string;
    notes: string | null;
    createdAt: string;
}

export async function getLoans(): Promise<Loan[]> {
    const response = await apiClient.get<{
        loans: Loan[];
    }>("/loans");

    return response.data.loans.map((loan) => ({
        ...loan,
        amount: Number(loan.amount),
        totalPaid: Number(loan.totalPaid),
        remainingBalance: Number(loan.remainingBalance),
    }));
}
export async function getLoanById(
    loanId: string
): Promise<{
    loan: Loan;
    remainingBalance: number;
}> {
    const response = await apiClient.get<{
        loan: Loan;
        remainingBalance: string;
    }>(`/loans/${loanId}`);

    return {
        loan: {
            ...response.data.loan,
            amount: Number(response.data.loan.amount),
            totalPaid: Number(response.data.loan.totalPaid),
            remainingBalance: Number(response.data.remainingBalance),
        },
        remainingBalance: Number(response.data.remainingBalance),
    };
}

export async function createLoan(
    input: CreateLoanInput
): Promise<Loan> {
    const response = await apiClient.post<Loan>(
        "/loans",
        input
    );

    return {
        ...response.data,
        amount: Number(response.data.amount),
        totalPaid: Number(response.data.totalPaid),
        remainingBalance:
            Number(response.data.amount) -
            Number(response.data.totalPaid),
    };
}

export async function createLoanPayment(
    input: CreateLoanPaymentInput
): Promise<LoanPayment> {
    const response = await apiClient.post<{
        payment: LoanPayment;
        loan: Loan;
        remainingBalance: string;
    }>("/loans/payments", input);

    return {
        ...response.data.payment,
        amount: Number(response.data.payment.amount),
    };
}

export async function getLoanPayments(
    loanId: string
): Promise<LoanPayment[]> {
    const response = await apiClient.get<{
        payments: LoanPayment[];
    }>(`/loans/${loanId}/payments`);

    return response.data.payments.map((payment) => ({
        ...payment,
        amount: Number(payment.amount),
    }));
}