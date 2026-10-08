import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {

    getLoanById,
    getLoanPayments,
    type Loan,
    type LoanPayment
} from "../../api/loans.api";

import { formatRwf } from "../../utils/format";

import RecordLoanPaymentModal from "./RecordLoanPaymentModal";

interface LoanDetailsModalProps {
    loanId: string;
    onClose: () => void;
    onUpdated: () => void;
}

export default function LoanDetailsModal({
    loanId,
    onClose,
    onUpdated,
}: LoanDetailsModalProps) {
    const [loan, setLoan] = useState<Loan | null>(null);
    const [remainingBalance, setRemainingBalance] =
        useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [paymentOpen, setPaymentOpen] =
        useState(false);
        const [payments, setPayments] = useState<
            LoanPayment[]
        >([]);

        const [paymentsLoading, setPaymentsLoading] =
            useState(true);
const loadLoan = async () => {
    try {
        setLoading(true);
        setPaymentsLoading(true);
        setError("");

        const [loanResponse, paymentResponse] =
            await Promise.all([
                getLoanById(loanId),
                getLoanPayments(loanId),
            ]);

        setLoan(loanResponse.loan);

        setRemainingBalance(
            loanResponse.remainingBalance
        );

        setPayments(paymentResponse);
    } catch (error) {
        console.error(
            "Failed to load loan details:",
            error
        );

        setError(
            "Failed to load loan details. Please try again."
        );
    } finally {
        setLoading(false);
        setPaymentsLoading(false);
    }
};

    useEffect(() => {
        loadLoan();
    }, [loanId]);

    const handlePaymentCreated = async () => {
        await loadLoan();
        onUpdated();
    };

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
                <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">
                                Loan Details
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                View loan information and repayments.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                        {loading && (
                            <p className="text-sm text-slate-500">
                                Loading loan details...
                            </p>
                        )}

                        {error && (
                            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        {!loading && !error && loan && (
                            <div className="space-y-6">
                                {/* Loan information */}
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-900">
                                        Loan Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Lender
                                            </p>

                                            <p className="mt-1 text-sm font-medium text-slate-900">
                                                {loan.lender}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Loan Date
                                            </p>

                                            <p className="mt-1 text-sm font-medium text-slate-900">
                                                {new Date(
                                                    loan.loanDate
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Received Through
                                            </p>

                                            <p className="mt-1 text-sm font-medium text-slate-900">
                                                {loan.paymentMethod ===
                                                "MTN_MOMO"
                                                    ? "MTN MoMo"
                                                    : loan.paymentMethod ===
                                                        "CASH"
                                                      ? "Cash"
                                                      : "—"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Due Date
                                            </p>

                                            <p className="mt-1 text-sm font-medium text-slate-900">
                                                {loan.dueDate
                                                    ? new Date(
                                                          `${loan.dueDate}T00:00:00`
                                                      ).toLocaleDateString()
                                                    : "—"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Status
                                            </p>

                                            <span
                                                className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    loan.status ===
                                                    "PAID"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {loan.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Financial summary */}
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-900">
                                        Repayment Summary
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="rounded-lg bg-slate-50 p-4">
                                            <p className="text-xs text-slate-500">
                                                Original Amount
                                            </p>

                                            <p className="mt-1 text-lg font-semibold text-slate-900">
                                                {formatRwf(
                                                    loan.amount
                                                )}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-slate-50 p-4">
                                            <p className="text-xs text-slate-500">
                                                Total Paid
                                            </p>

                                            <p className="mt-1 text-lg font-semibold text-slate-900">
                                                {formatRwf(
                                                    loan.totalPaid
                                                )}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-slate-50 p-4">
                                            <p className="text-xs text-slate-500">
                                                Outstanding
                                            </p>

                                            <p className="mt-1 text-lg font-semibold text-slate-900">
                                                {formatRwf(
                                                    remainingBalance
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                           
                           {/* Payment History */}
<div>
    <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">
            Payment History
        </h3>

        <span className="text-xs text-slate-500">
            {payments.length}{" "}
            {payments.length === 1
                ? "payment"
                : "payments"}
        </span>
    </div>

    {paymentsLoading ? (
        <p className="text-sm text-slate-500">
            Loading payment history...
        </p>
    ) : payments.length === 0 ? (
        <div className="rounded-lg bg-slate-50 px-4 py-6 text-center">
            <p className="text-sm text-slate-500">
                No payments recorded yet.
            </p>
        </div>
    ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                Date
                            </th>

                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                Method
                            </th>

                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-slate-500">
                                Amount
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white">
                        {payments.map((payment) => (
                            <tr key={payment.id}>
                                <td className="px-4 py-3 text-sm text-slate-700">
                                    {new Date(
                                        payment.paymentDate
                                    ).toLocaleDateString()}
                                        </td>

                                        <td className="px-4 py-3 text-sm text-slate-700">
                                            {payment.paymentMethod ===
                                            "MTN_MOMO"
                                                ? "MTN MoMo"
                                                : "Cash"}
                                        </td>

                                        <td className="px-4 py-3 text-right text-sm font-medium text-slate-900">
                                            {formatRwf(
                                                payment.amount
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
                                {/* Notes */}
                                {loan.notes && (
                                    <div>
                                        <h3 className="mb-2 text-sm font-semibold text-slate-900">
                                            Notes
                                        </h3>

                                        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                                            {loan.notes}
                                        </p>
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex justify-end border-t border-slate-200 pt-5">
                                    {remainingBalance > 0 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPaymentOpen(
                                                    true
                                                )
                                            }
                                            className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                                        >
                                            Record Payment
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {paymentOpen && loan && (
                <RecordLoanPaymentModal
                    loanId={loan.id}
                    remainingBalance={
                        remainingBalance
                    }
                    onClose={() =>
                        setPaymentOpen(false)
                    }
                    onCreated={
                        handlePaymentCreated
                    }
                />
            )}
        </>
    );
}