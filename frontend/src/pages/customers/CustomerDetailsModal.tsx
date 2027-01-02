import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";

import {
    getCustomerBalance,
    getCustomerPayments,
    type CustomerBalance,
    type CustomerPayment,
} from "../../api/customers.api";
import { MobileRecord, RecordField } from "../../components/ui/MobileRecord";
import ResponsiveModal from "../../components/ui/ResponsiveModal";
import { formatRwf } from "../../utils/format";

interface CustomerDetailsModalProps {
    customerId: string;
    refreshKey: number;
    onClose: () => void;
    onRecordPayment: (
        customerName: string,
        outstandingBalance: number
    ) => void;
}

export default function CustomerDetailsModal({
    customerId,
    refreshKey,
    onClose,
    onRecordPayment,
}: CustomerDetailsModalProps) {
    const [balance, setBalance] =
        useState<CustomerBalance | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [payments, setPayments] =
        useState<CustomerPayment[]>([]);

    const [paymentsLoading, setPaymentsLoading] =
        useState(true);

    useEffect(() => {
        let active = true;

        const loadCustomerData = async () => {
            try {
                setLoading(true);
                setPaymentsLoading(true);
                setError("");

                const [balanceData, paymentData] =
                    await Promise.all([
                        getCustomerBalance(customerId),
                        getCustomerPayments(customerId),
                    ]);

                if (!active) return;
                setBalance(balanceData);
                setPayments(paymentData);
            } catch (error) {
                if (!active) return;
                console.error(
                    "Failed to load customer details:",
                    error
                );

                setError(
                    "Failed to load customer details. Please try again."
                );
            } finally {
                if (active) {
                    setLoading(false);
                    setPaymentsLoading(false);
                }
            }
        };

        loadCustomerData();

        return () => {
            active = false;
        };
    }, [customerId, refreshKey]);

    return (
        <ResponsiveModal open title="Customer Details" onClose={onClose}>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                {loading ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                        Loading customer details...
                    </div>
                ) : error ? (
                    <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                ) : balance ? (
                    <div className="space-y-5 wrap-anywhere sm:space-y-6">
                        <dl className="grid gap-3 sm:grid-cols-2">
                            <RecordField label="Name" value={balance.customer.name} />
                            <RecordField label="Phone" value={balance.customer.phone || "—"} />
                        </dl>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-slate-900">
                                Credit Summary
                            </h3>
                            <dl className="grid gap-2 tabular-nums sm:grid-cols-3 sm:gap-3">
                                <div className="rounded-lg bg-slate-50 p-3">
                                    <dt className="text-xs text-slate-500">Credit Sales</dt>
                                    <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">
                                        {formatRwf(balance.totalCreditSales)}
                                    </dd>
                                </div>
                                <div className="rounded-lg bg-emerald-50 p-3">
                                    <dt className="text-xs text-emerald-700">Payments</dt>
                                    <dd className="mt-1 font-semibold text-emerald-800 sm:text-lg">
                                        {formatRwf(balance.totalPayments)}
                                    </dd>
                                </div>
                                <div className="rounded-lg bg-red-50 p-3">
                                    <dt className="text-xs text-red-700">Outstanding</dt>
                                    <dd className="mt-1 text-lg font-semibold text-red-800">
                                        {formatRwf(balance.outstandingBalance)}
                                    </dd>
                                </div>
                            </dl>
                        </section>

                        <section>
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-sm font-semibold text-slate-900">Payment History</h3>
                                <span className="text-xs text-slate-500">
                                    {payments.length} {payments.length === 1 ? "payment" : "payments"}
                                </span>
                            </div>
                            {paymentsLoading ? (
                                <p className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                                    Loading payment history...
                                </p>
                            ) : payments.length === 0 ? (
                                <p className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                                    No payments recorded yet.
                                </p>
                            ) : (
                                <PaymentHistory payments={payments} />
                            )}
                        </section>

                        {balance.customer.notes && (
                            <section>
                                <h3 className="mb-2 text-sm font-semibold text-slate-900">Notes</h3>
                                <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                                    {balance.customer.notes}
                                </p>
                            </section>
                        )}
                    </div>
                ) : null}
            </div>

            <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:py-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="min-h-11 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    Close
                </button>
                {!loading && !error && balance && balance.outstandingBalance > 0 && (
                    <button
                        type="button"
                        onClick={() => onRecordPayment(balance.customer.name, balance.outstandingBalance)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
                    >
                        <CreditCard size={17} />
                        Record Payment
                    </button>
                )}
            </footer>
        </ResponsiveModal>
    );
}

function formatPaymentDate(date: string) {
    return new Date(date).toLocaleDateString("en-RW", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function PaymentBadge({ method }: { method: CustomerPayment["paymentMethod"] }) {
    const colors = method === "CASH"
        ? "bg-green-100 text-green-700"
        : "bg-blue-100 text-blue-700";

    return (
        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${colors}`}>
            {method === "MTN_MOMO" ? "MTN MoMo" : "Cash"}
        </span>
    );
}

function PaymentHistory({ payments }: { payments: CustomerPayment[] }) {
    return (
        <>
            <div className="space-y-3 sm:hidden">
                {payments.map((payment) => (
                    <MobileRecord key={payment.id}>
                        <dl className="grid grid-cols-2 gap-3">
                            <RecordField label="Date" value={formatPaymentDate(payment.paymentDate)} />
                            <RecordField
                                label="Method"
                                value={<PaymentBadge method={payment.paymentMethod} />}
                            />
                            <RecordField
                                className="col-span-2"
                                label="Amount"
                                value={formatRwf(payment.amount)}
                            />
                        </dl>
                    </MobileRecord>
                ))}
            </div>
            <div className="hidden max-h-64 overflow-auto rounded-lg border border-slate-200 sm:block">
                <table className="w-full min-w-115 text-left text-sm">
                    <thead className="sticky top-0 bg-slate-50 text-slate-600">
                        <tr className="border-b border-slate-200">
                            <th className="px-4 py-3 font-medium">Date</th>
                            <th className="px-4 py-3 font-medium">Method</th>
                            <th className="px-4 py-3 text-right font-medium">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map((payment) => (
                            <tr key={payment.id} className="border-b border-slate-100 last:border-0">
                                <td className="px-4 py-3 text-slate-700">
                                    {formatPaymentDate(payment.paymentDate)}
                                </td>
                                <td className="px-4 py-3">
                                    <PaymentBadge method={payment.paymentMethod} />
                                </td>
                                <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                                    {formatRwf(payment.amount)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
