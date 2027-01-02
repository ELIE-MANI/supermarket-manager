import { useState } from "react";
import ResponsiveModal from "../../components/ui/ResponsiveModal";
import { formatDateForInput } from "../../utils/format";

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
        () => formatDateForInput(new Date())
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

    const controlClass = "min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50 sm:text-sm";

    return (
        <ResponsiveModal
            open
            title="Add Loan"
            description="Record money borrowed by the business."
            size="sm"
            onClose={onClose}
            busy={saving}
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">
                    {/* Lender */}
                    <div>
                        <label htmlFor="loan-lender" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Lender
                        </label>

                        <input
                            id="loan-lender"
                            disabled={saving}
                            type="text"
                            value={lender}
                            onChange={(event) =>
                                setLender(event.target.value)
                            }
                            placeholder="e.g. Bank of Kigali"
                            className={controlClass}
                        />
                    </div>

                    {/* Amount */}
                    <div>
                        <label htmlFor="loan-amount" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Loan Amount
                        </label>

                        <input
                            id="loan-amount"
                            disabled={saving}
                            type="number"
                            inputMode="numeric"
                            min="1"
                            step="1"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="e.g. 100000"
                            className={controlClass}
                        />
                    </div>

                    {/* Receiving method */}
                    <div>
                        <label htmlFor="loan-method" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Money Received Through
                        </label>

                        <select
                            id="loan-method"
                            disabled={saving}
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target.value as LoanReceivingMethod
                                )
                            }
                            className={controlClass}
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
                        <label htmlFor="loan-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Loan Date
                        </label>

                        <input
                            id="loan-date"
                            disabled={saving}
                            type="date"
                            value={loanDate}
                            onChange={(event) =>
                                setLoanDate(event.target.value)
                            }
                            className={controlClass}
                        />
                    </div>

                    {/* Due date */}
                    <div>
                        <label htmlFor="loan-due" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Due Date
                            <span className="ml-1 font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>

                        <input
                            id="loan-due"
                            disabled={saving}
                            type="date"
                            value={dueDate}
                            min={loanDate}
                            onChange={(event) =>
                                setDueDate(event.target.value)
                            }
                            className={controlClass}
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label htmlFor="loan-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Notes
                            <span className="ml-1 font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>

                        <textarea
                            id="loan-notes"
                            disabled={saving}
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            placeholder="Optional explanation..."
                            rows={3}
                            className={`resize-none ${controlClass}`}
                        />
                    </div>
                </div>

                <footer className="shrink-0 space-y-2 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
                    {error && (
                        <div role="alert" className="max-h-[18dvh] overflow-y-auto wrap-anywhere rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="min-h-11 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="min-h-11 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save Loan"}
                        </button>
                    </div>
                </footer>
            </form>
        </ResponsiveModal>
    );
}
