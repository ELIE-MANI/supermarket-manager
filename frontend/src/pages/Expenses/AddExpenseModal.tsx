import { useState } from "react";
import ResponsiveModal from "../../components/ui/ResponsiveModal";
import { formatDateForInput } from "../../utils/format";

import {
    createExpense,
    type ExpensePaymentMethod,
} from "../../api/expenses.api";

interface AddExpenseModalProps {
    onClose: () => void;
    onCreated: () => void;
}

const expenseCategories = [
    "Rent",
    "Electricity",
    "Water",
    "Transport",
    "Internet",
    "Packaging",
    "Taxes",
    "Cleaning",
    "Local Security",
    "Other",
];

export default function AddExpenseModal({
    onClose,
    onCreated,
}: AddExpenseModalProps) {
    const [category, setCategory] = useState("");
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] =
        useState<ExpensePaymentMethod>("CASH");
    const [expenseDate, setExpenseDate] = useState(
        () => formatDateForInput(new Date())
    );
    const [notes, setNotes] = useState("");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        setError("");

        if (!category) {
            setError("Please select an expense category.");
            return;
        }

        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            setError("Amount must be greater than 0.");
            return;
        }

        try {
            setSaving(true);

            await createExpense({
                category,
                amount: numericAmount,
                paymentMethod,
                expenseDate,
                notes: notes.trim() || undefined,
            });

            onCreated();
            onClose();
        } catch (error) {
            console.error("Failed to create expense:", error);

            setError(
                "Failed to record expense. Please check your information and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const controlClass = "min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50 sm:text-sm";

    return (
        <ResponsiveModal
            open
            title="Add Expense"
            description="Record a business expense."
            size="sm"
            onClose={onClose}
            busy={saving}
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">
                    <div>
                        <label htmlFor="expense-category" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Category
                        </label>

                        <select
                            id="expense-category"
                            disabled={saving}
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                            className={controlClass}
                        >
                            <option value="">Select category</option>

                            {expenseCategories.map((expenseCategory) => (
                                <option
                                    key={expenseCategory}
                                    value={expenseCategory}
                                >
                                    {expenseCategory}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="expense-amount" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Amount
                        </label>

                        <input
                            id="expense-amount"
                            disabled={saving}
                            type="number"
                            inputMode="numeric"
                            min="1"
                            step="1"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            placeholder="e.g. 20000"
                            className={controlClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="expense-method" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Method
                        </label>

                        <select
                            id="expense-method"
                            disabled={saving}
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target.value as ExpensePaymentMethod
                                )
                            }
                            className={controlClass}
                        >
                            <option value="CASH">Cash</option>
                            <option value="MTN_MOMO">MTN MoMo</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="expense-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Expense Date
                        </label>

                        <input
                            id="expense-date"
                            disabled={saving}
                            type="date"
                            value={expenseDate}
                            onChange={(event) =>
                                setExpenseDate(event.target.value)
                            }
                            className={controlClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="expense-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
                            Notes
                        </label>

                        <textarea
                            id="expense-notes"
                            disabled={saving}
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Optional explanation..."
                            rows={3}
                            className={`resize-none ${controlClass}`}
                        />
                    </div>
                </div>

                <footer className="shrink-0 space-y-3 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
                    {error && (
                        <div role="alert" className="max-h-[18dvh] overflow-y-auto wrap-anywhere rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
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
                            {saving ? "Saving..." : "Save Expense"}
                        </button>
                    </div>
                </footer>
            </form>
        </ResponsiveModal>
    );
}
