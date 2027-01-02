import { useCallback, useEffect, useRef, useState } from "react";
import { MobileRecord, RecordField } from "../../components/ui/MobileRecord";
import ResponsiveModal from "../../components/ui/ResponsiveModal";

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

    const [payments, setPayments] = useState<LoanPayment[]>([]);
    const requestId = useRef(0);

    const loadLoan = useCallback(async () => {
        const current = ++requestId.current;
        try {
            setLoading(true);
            setError("");

            const [loanResponse, paymentResponse] = await Promise.all([
                getLoanById(loanId),
                getLoanPayments(loanId),
            ]);

            if (current !== requestId.current) return;
            setLoan(loanResponse.loan);
            setRemainingBalance(loanResponse.remainingBalance);
            setPayments(paymentResponse);
        } catch (error) {
            if (current !== requestId.current) return;
            console.error("Failed to load loan details:", error);
            setError("Failed to load loan details. Please try again.");
        } finally {
            if (current === requestId.current) {
                setLoading(false);
            }
        }
    }, [loanId]);

    useEffect(() => {
        loadLoan();

        return () => {
            requestId.current++;
        };
    }, [loadLoan]);

    const handlePaymentCreated = async () => {
        await loadLoan();
        onUpdated();
    };

    const details = !loading && !error && loan?.id === loanId ? loan : null;

    return (
        <>
            <ResponsiveModal
                open
                title="Loan Details"
                description="View loan information and repayments."
                onClose={onClose}
            >
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                    {loading && (
                        <p className="py-10 text-center text-sm text-slate-500">
                            Loading loan details...
                        </p>
                    )}
                    {error && (
                        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}
                    {details && (
                        <div className="space-y-5 wrap-anywhere sm:space-y-6">
                            <section>
                                <h3 className="mb-3 text-sm font-semibold text-slate-900">Loan Information</h3>
                                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <RecordField className="col-span-full" label="Lender" value={details.lender} />
                                    <RecordField label="Loan Date" value={new Date(details.loanDate).toLocaleDateString()} />
                                    <RecordField
                                        label="Received Through"
                                        value={details.paymentMethod === "MTN_MOMO"
                                            ? "MTN MoMo"
                                            : details.paymentMethod === "CASH" ? "Cash" : "—"}
                                    />
                                    <RecordField
                                        label="Due Date"
                                        value={details.dueDate
                                            ? new Date(`${details.dueDate}T00:00:00`).toLocaleDateString()
                                            : "—"}
                                    />
                                    <RecordField
                                        label="Status"
                                        value={
                                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                details.status === "PAID"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                            }`}>
                                                {details.status}
                                            </span>
                                        }
                                    />
                                </dl>
                            </section>

                            <section>
                                <h3 className="mb-3 text-sm font-semibold text-slate-900">Repayment Summary</h3>
                                <dl className="grid gap-2 sm:grid-cols-3 sm:gap-3">
                                    <RecordField
                                        className="rounded-lg bg-slate-50 p-3"
                                        label="Original Amount"
                                        value={formatRwf(details.amount)}
                                    />
                                    <RecordField
                                        className="rounded-lg bg-slate-50 p-3"
                                        label="Total Paid"
                                        value={formatRwf(details.totalPaid)}
                                    />
                                    <RecordField
                                        className="rounded-lg bg-slate-50 p-3"
                                        label="Outstanding"
                                        value={formatRwf(remainingBalance)}
                                    />
                                </dl>
                            </section>

                            <PaymentHistory payments={payments} />

                            {details.notes && (
                                <section>
                                    <h3 className="mb-2 text-sm font-semibold text-slate-900">Notes</h3>
                                    <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                                        {details.notes}
                                    </p>
                                </section>
                            )}
                        </div>
                    )}
                </div>

                <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-11 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Close
                    </button>
                    {details && remainingBalance > 0 && (
                        <button
                            type="button"
                            onClick={() => setPaymentOpen(true)}
                            className="min-h-11 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Record Payment
                        </button>
                    )}
                </footer>
            </ResponsiveModal>

            {paymentOpen && details && (
                <RecordLoanPaymentModal
                    loanId={details.id}
                    remainingBalance={remainingBalance}
                    onClose={() => setPaymentOpen(false)}
                    onCreated={handlePaymentCreated}
                />
            )}
        </>
    );
}

function PaymentHistory({ payments }: { payments: LoanPayment[] }) {
    return (
        <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">Payment History</h3>
                <span className="text-xs text-slate-500">
                    {payments.length} {payments.length === 1 ? "payment" : "payments"}
                </span>
            </div>
            {payments.length === 0 ? (
                <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                    No payments recorded yet.
                </p>
            ) : (
                <>
                    <div className="space-y-3 sm:hidden">
                        {payments.map((payment) => (
                            <MobileRecord key={payment.id}>
                                <dl className="grid grid-cols-2 gap-3">
                                    <RecordField label="Date" value={new Date(payment.paymentDate).toLocaleDateString()} />
                                    <RecordField label="Method" value={payment.paymentMethod === "MTN_MOMO" ? "MTN MoMo" : "Cash"} />
                                    <RecordField className="col-span-2" label="Amount" value={formatRwf(payment.amount)} />
                                </dl>
                            </MobileRecord>
                        ))}
                    </div>
                    <div className="hidden overflow-x-auto rounded-lg border border-slate-200 sm:block">
                        <table className="w-full min-w-115 divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Date</th>
                                    <th className="px-4 py-3 font-medium">Method</th>
                                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-slate-700">
                                {payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td className="px-4 py-3">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                                        <td className="px-4 py-3">{payment.paymentMethod === "MTN_MOMO" ? "MTN MoMo" : "Cash"}</td>
                                        <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                                            {formatRwf(payment.amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </section>
    );
}
