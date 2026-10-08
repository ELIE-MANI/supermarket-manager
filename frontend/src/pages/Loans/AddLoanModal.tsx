import { useState } from "react";
import { X } from "lucide-react";

import {
    createLoan,
    type LoanReceivingMethod,
} from "../../api/loans.api";

interface AddLoanModalProps {
    onClose: () => void;
    onCreated: () => void;
}

export default function AddLoanModal({
    onClose,
    onCreated,
}: AddLoanModalProps) {
    const [lender, setLender] = useState("");
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] =
        useState<LoanReceivingMethod>("CASH");

    const [loanDate, setLoanDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [dueDate, setDueDate] = useState("");
    const [notes, setNotes] = useState("");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (
        event: React.FormEvent
    ) => {
        event.preventDefault();

        setError("");

        const trimmedLender = lender.trim();
        const numericAmount = Number(amount);

        if (!trimmedLender) {
            setError("Lender is required.");
            return;
        }

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0
        ) {
            setError("Loan amount must be greater than 0.");
            return;
        }

        if (!loanDate) {
            setError("Loan date is required.");
            return;
        }

        if (dueDate && dueDate < loanDate) {
            setError(
                "Due date cannot be before the loan date."
            );
            return;
        }

        try {
            setSaving(true);

            await createLoan({
                lender: trimmedLender,
                amount: numericAmount,
                paymentMethod,
                loanDate,
                dueDate: dueDate || undefined,
                notes: notes.trim() || undefined,
            });

            onCreated();
            onClose();
        } catch (error) {
            console.error(
                "Failed to create loan:",
                error
            );

            setError(
                "Failed to record the loan. Please check your information and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center overflow-y-auto justify-center bg-black/40 p-4">
            <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Add Loan
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Record money borrowed by the business.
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

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Lender */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Lender
                        </label>

                        <input
                            type="text"
                            value={lender}
                            onChange={(event) =>
                                setLender(event.target.value)
                            }
                            placeholder="e.g. Bank of Kigali"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    {/* Amount */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Loan Amount
                        </label>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="e.g. 100000"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    {/* Receiving method */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Money Received Through
                        </label>

                        <select
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target.value as LoanReceivingMethod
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

                    {/* Loan date */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Loan Date
                        </label>

                        <input
                            type="date"
                            value={loanDate}
                            onChange={(event) =>
                                setLoanDate(event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    {/* Due date */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Due Date
                            <span className="ml-1 font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>

                        <input
                            type="date"
                            value={dueDate}
                            min={loanDate}
                            onChange={(event) =>
                                setDueDate(event.target.value)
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
                            placeholder="Optional explanation..."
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
                {saving ? "Saving..." : "Save Loan"}
            </button>
        </div>
                        </form>
            </div>
        </div>
    );
}