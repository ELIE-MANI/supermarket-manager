import { type FormEvent, useState } from "react";
import ResponsiveModal from "../../components/ui/ResponsiveModal";

import {
    createCustomerPayment,
    type CustomerPaymentMethod,
} from "../../api/customers.api";

import { formatRwf } from "../../utils/format";

interface RecordCustomerPaymentModalProps {
    customerId: string;
    customerName: string;
    outstandingBalance: number;
    onClose: () => void;
    onSuccess: () => void;
}

export default function RecordCustomerPaymentModal({
    customerId,
    customerName,
    outstandingBalance,
    onClose,
    onSuccess,
}: RecordCustomerPaymentModalProps) {
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] =
        useState<CustomerPaymentMethod>("CASH");
    const [notes, setNotes] = useState("");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");

        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            setError("Payment amount must be greater than 0.");
            return;
        }

        if (numericAmount > outstandingBalance) {
            setError(
                `Payment cannot exceed the outstanding balance of ${formatRwf(
                    outstandingBalance
                )}.`
            );
            return;
        }

        try {
            setSaving(true);

            await createCustomerPayment({
                customerId,
                amount: numericAmount,
                paymentMethod,
                notes: notes.trim() || undefined,
            });

            onSuccess();
        } catch (error: any) {
            console.error(
                "Failed to record customer payment:",
                error
            );

            setError(
                error?.response?.data?.message ||
                    "Failed to record payment."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ResponsiveModal
            open
            title="Record Customer Payment"
            size="sm"
            onClose={onClose}
            busy={saving}
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div id="payment-balance" className="shrink-0 bg-red-50 px-4 py-2 sm:px-6">
                    <p className="text-xs font-medium text-red-700">Outstanding Balance</p>
                    <p className="wrap-anywhere text-lg font-semibold tabular-nums text-red-800 sm:text-xl">
                        {formatRwf(outstandingBalance)}
                    </p>
                </div>
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">
                    <p className="wrap-anywhere font-semibold text-slate-900">{customerName}</p>

                    {/* Amount */}
                    <div>
                        <label
                            htmlFor="payment-amount"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Payment Amount
                        </label>

                        <input
                            id="payment-amount"
                            disabled={saving}
                            type="number"
                            inputMode="numeric"
                            aria-describedby="payment-balance"
                            min="1"
                            max={outstandingBalance}
                            step="1"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="Enter amount"
                            required
                            className="min-h-11 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-base sm:text-sm outline-none focus:border-slate-400"
                        />
                    </div>

                    {/* Payment method */}
                    <div>
                        <label
                            htmlFor="payment-method"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Payment Method
                        </label>

                        <select
                            id="payment-method"
                            disabled={saving}
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target
                                        .value as CustomerPaymentMethod
                                )
                            }
                            className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base sm:text-sm outline-none focus:border-slate-400"
                        >
                            <option value="CASH">
                                Cash
                            </option>

                            <option value="MTN_MOMO">
                                MTN MoMo
                            </option>
                        </select>
                    </div>

                    {/* Notes */}
                    <div>
                        <label
                            htmlFor="payment-notes"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Notes
                        </label>

                        <textarea
                            id="payment-notes"
                            disabled={saving}
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            rows={3}
                            placeholder="Optional payment note..."
                            className="min-h-11 w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-base sm:text-sm outline-none focus:border-slate-400"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <div role="alert" className="wrap-anywhere rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}
                </div>

                <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="min-h-11 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="min-h-11 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving
                            ? "Saving..."
                            : "Record Payment"}
                    </button>
                </footer>
            </form>
        </ResponsiveModal>
    );
}
