import { useEffect, useState } from "react";
import { CreditCard, X } from "lucide-react";

import {
    getCustomerBalance,
    getCustomerPayments,
    type CustomerBalance,
    type CustomerPayment,
} from "../../api/customers.api";
import { formatRwf } from "../../utils/format";

interface CustomerDetailsModalProps {
    customerId: string;
    onClose: () => void;
    onRecordPayment: (
        customerName: string,
        outstandingBalance: number
    ) => void;
}

export default function CustomerDetailsModal({
    customerId,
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

                setBalance(balanceData);
                setPayments(paymentData);
            } catch (error) {
                console.error(
                    "Failed to load customer details:",
                    error
                );

                setError(
                    "Failed to load customer details. Please try again."
                );
            } finally {
                setLoading(false);
                setPaymentsLoading(false);
            }
        };

        loadCustomerData();
    }, [customerId]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Customer Details
                        </h2>

                        {balance && (
                            <p className="mt-1 text-sm text-slate-500">
                                {balance.customer.name}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="max-h-[80vh] overflow-y-auto p-6">
                    {loading ? (
                        <div className="py-10 text-center text-sm text-slate-500">
                            Loading customer details...
                        </div>
                    ) : error ? (
                        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    ) : balance ? (
                        <div className="space-y-6">
                            {/* Customer Information */}
                            <div>
                                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                                    Customer Information
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Name
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-900">
                                            {balance.customer.name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Phone
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-900">
                                            {balance.customer.phone ||
                                                "—"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Credit Summary */}
                            <div>
                                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                                    Credit Summary
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {/* Credit Sales */}
                                    <div className="rounded-lg bg-slate-50 p-4">
                                        <p className="text-xs text-slate-500">
                                            Credit Sales
                                        </p>

                                        <p className="mt-1 text-lg font-semibold text-slate-900">
                                            {formatRwf(
                                                balance.totalCreditSales
                                            )}
                                        </p>
                                    </div>

                                    {/* Payments */}
                                    <div className="rounded-lg bg-emerald-50 p-4">
                                        <p className="text-xs text-emerald-700">
                                            Payments
                                        </p>

                                        <p className="mt-1 text-lg font-semibold text-emerald-800">
                                            {formatRwf(
                                                balance.totalPayments
                                            )}
                                        </p>
                                    </div>

                                    {/* Outstanding */}
                                    <div className="rounded-lg bg-red-50 p-4">
                                        <p className="text-xs text-red-700">
                                            Outstanding
                                        </p>

                                        <p className="mt-1 text-lg font-semibold text-red-800">
                                            {formatRwf(
                                                balance.outstandingBalance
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
                                        {payments.length} payment
                                        {payments.length === 1
                                            ? ""
                                            : "s"}
                                    </span>
                                </div>

                                {paymentsLoading ? (
                                    <div className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                                        Loading payment history...
                                    </div>
                                ) : payments.length === 0 ? (
                                    <div className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                                        No payments recorded yet.
                                    </div>
                                ) : (
                                    <div className="overflow-hidden rounded-lg border border-slate-200">
                                        <div className="max-h-64 overflow-y-auto">
                                            <table className="min-w-full text-sm">
                                                <thead className="sticky top-0 bg-slate-50">
                                                    <tr className="border-b border-slate-200">
                                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                                            Date
                                                        </th>

                                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                                            Method
                                                        </th>

                                                        <th className="px-4 py-3 text-right font-medium text-slate-600">
                                                            Amount
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {payments.map(
                                                        (
                                                            payment
                                                        ) => (
                                                            <tr
                                                                key={
                                                                    payment.id
                                                                }
                                                                className="border-b border-slate-100 last:border-0"
                                                            >
                                                                <td className="px-4 py-3 text-slate-700">
                                                                    {new Date(
                                                                        payment.paymentDate
                                                                    ).toLocaleDateString(
                                                                        "en-RW",
                                                                        {
                                                                            year: "numeric",
                                                                            month: "short",
                                                                            day: "numeric",
                                                                        }
                                                                    )}
                                                                </td>

                                                                <td className="px-4 py-3">
                                                                    <span
                                                                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                                                                            payment.paymentMethod ===
                                                                            "CASH"
                                                                                ? "bg-green-100 text-green-700"
                                                                                : "bg-blue-100 text-blue-700"
                                                                        }`}
                                                                    >
                                                                        {payment.paymentMethod ===
                                                                        "MTN_MOMO"
                                                                            ? "MTN MoMo"
                                                                            : "Cash"}
                                                                    </span>
                                                                </td>

                                                                <td className="px-4 py-3 text-right font-medium text-slate-900">
                                                                    {formatRwf(
                                                                        payment.amount
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Notes */}
                            {balance.customer.notes && (
                                <div>
                                    <h3 className="mb-2 text-sm font-semibold text-slate-900">
                                        Notes
                                    </h3>

                                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                                        {balance.customer.notes}
                                    </p>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Close
                                </button>

                                {balance.outstandingBalance > 0 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onRecordPayment(
                                                balance.customer.name,
                                                balance.outstandingBalance
                                            )
                                        }
                                        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                                    >
                                        <CreditCard size={17} />
                                        Record Payment
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}