import { useState } from "react";
import { X } from "lucide-react";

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
        new Date().toISOString().split("T")[0]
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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Add Expense
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Record a business expense.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Category
                        </label>

                        <select
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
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
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Amount
                        </label>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            placeholder="e.g. 20000"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Payment Method
                        </label>

                        <select
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(
                                    event.target.value as ExpensePaymentMethod
                                )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        >
                            <option value="CASH">Cash</option>
                            <option value="MTN_MOMO">MTN MoMo</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Expense Date
                        </label>

                        <input
                            type="date"
                            value={expenseDate}
                            onChange={(event) =>
                                setExpenseDate(event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Notes
                        </label>

                        <textarea
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Optional explanation..."
                            rows={3}
                            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>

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
                            {saving ? "Saving..." : "Save Expense"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}