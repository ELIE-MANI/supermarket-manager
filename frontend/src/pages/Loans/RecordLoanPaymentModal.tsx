import { useState } from "react";
import { X } from "lucide-react";

import {
    createLoanPayment,
    type LoanPaymentMethod,
} from "../../api/loans.api";

interface RecordLoanPaymentModalProps {
    loanId: string;
    remainingBalance: number;
    onClose: () => void;
    onCreated: () => void;
}

export default function RecordLoanPaymentModal({
    loanId,
    remainingBalance,
    onClose,
    onCreated,
}: RecordLoanPaymentModalProps) {
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] =
        useState<LoanPaymentMethod>("CASH");

    const [paymentDate, setPaymentDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [notes, setNotes] = useState("");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (
        event: React.FormEvent
    ) => {
        event.preventDefault();

        setError("");

        const numericAmount = Number(amount);

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0
        ) {
            setError(
                "Payment amount must be greater than 0."
            );
            return;
        }

        if (numericAmount > remainingBalance) {
            setError(
                `Payment cannot exceed the remaining balance of ${remainingBalance.toLocaleString()} RWF.`
            );
            return;
        }

        if (!paymentDate) {
            setError("Payment date is required.");
            return;
        }

        try {
            setSaving(true);

            await createLoanPayment({
                loanId,
                amount: numericAmount,
                paymentMethod,
                paymentDate,
                notes: notes.trim() || undefined,
            });

            onCreated();
            onClose();
        } catch (error) {
            console.error(
                "Failed to record loan payment:",
                error
            );

            setError(
                "Failed to record the loan payment. Please check your information and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
            <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Record Loan Payment
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Record a repayment toward this loan.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Remaining balance */}
                    <div className="rounded-lg bg-slate-50 px-4 py-3">
                        <p className="text-sm text-slate-500">
                            Remaining Balance
                        </p>

                        <p className="mt-1 text-xl font-semibold text-slate-900">
                            {remainingBalance.toLocaleString()} RWF
                        </p>
                    </div>

                    {/* Amount */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Amount
                        </label>

                        <input
                            type="number"
                            min="1"
                            max={remainingBalance}
                            step="1"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="e.g. 25000"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    {/* Payment method */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Method
                        </label>

                        <select
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target.value as LoanPaymentMethod
                                )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        >
                            <option value="CASH">
                                Cash
                            </option>

                            <option value="MTN_MOMO">
                                MTN MoMo
                            </option>
                        </select>
                    </div>

                    {/* Payment date */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Date
                        </label>

                        <input
                            type="date"
                            value={paymentDate}
                            onChange={(event) =>
                                setPaymentDate(event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Notes
                            <span className="ml-1 font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>

                        <textarea
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            placeholder="Optional payment note..."
                            rows={3}
                            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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