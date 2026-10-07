import { type FormEvent, useState } from "react";
import { X } from "lucide-react";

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
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Record Customer Payment
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {customerName}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >
                    {/* Outstanding balance */}
                    <div className="rounded-lg bg-red-50 p-4">
                        <p className="text-xs font-medium text-red-700">
                            Outstanding Balance
                        </p>

                        <p className="mt-1 text-xl font-semibold text-red-800">
                            {formatRwf(outstandingBalance)}
                        </p>
                    </div>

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
                            type="number"
                            min="1"
                            max={outstandingBalance}
                            step="1"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="Enter amount"
                            required
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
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
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target
                                        .value as CustomerPaymentMethod
                                )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-400"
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
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            rows={3}
                            placeholder="Optional payment note..."
                            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : "Record Payment"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}