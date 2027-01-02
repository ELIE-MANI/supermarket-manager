import { useRef, useState } from "react";
import ResponsiveModal from "../../components/ui/ResponsiveModal";
import { formatDateForInput } from "../../utils/format";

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
        () => formatDateForInput(new Date())
    );

    const [notes, setNotes] = useState("");

    const submitting = useRef(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (
        event: React.FormEvent
    ) => {
        event.preventDefault();
        if (submitting.current) return;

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
            submitting.current = true;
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
            submitting.current = false;
            setSaving(false);
        }
    };

    const controlClass = "min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50 sm:text-sm";

    return (
        <ResponsiveModal
            open
            title="Record Loan Payment"
            description="Record a repayment toward this loan."
            size="sm"
            onClose={onClose}
            busy={saving}
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div id="remaining-balance" className="shrink-0 bg-slate-50 px-4 py-2 sm:px-6">
                    <p className="text-sm text-slate-500">Remaining Balance</p>
                    <p className="wrap-anywhere text-lg font-semibold tabular-nums text-slate-900 sm:text-xl">
                        {remainingBalance.toLocaleString()} RWF
                    </p>
                </div>
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">
                    {/* Amount */}
                    <div>
                        <label htmlFor="repayment-amount" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Amount
                        </label>

                        <input
                            id="repayment-amount"
                            disabled={saving}
                            type="number"
                            inputMode="numeric"
                            aria-describedby="remaining-balance"
                            min="1"
                            max={remainingBalance}
                            step="1"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="e.g. 25000"
                            className={controlClass}
                        />
                    </div>

                    {/* Payment method */}
                    <div>
                        <label htmlFor="repayment-method" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Method
                        </label>

                        <select
                            id="repayment-method"
                            disabled={saving}
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target.value as LoanPaymentMethod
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

                    {/* Payment date */}
                    <div>
                        <label htmlFor="repayment-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Date
                        </label>

                        <input
                            id="repayment-date"
                            disabled={saving}
                            type="date"
                            value={paymentDate}
                            onChange={(event) =>
                                setPaymentDate(event.target.value)
                            }
                            className={controlClass}
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label htmlFor="repayment-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Notes
                            <span className="ml-1 font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>

                        <textarea
                            id="repayment-notes"
                            disabled={saving}
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            placeholder="Optional payment note..."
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
                            {saving
                                ? "Saving..."
                                : "Record Payment"}
                        </button>
                    </div>
                </footer>
            </form>
        </ResponsiveModal>
    );
}
