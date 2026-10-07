import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import Card from "../../components/ui/Card";
import {
    getExpenses,
    type Expense,
} from "../../api/expenses.api";
import AddExpenseModal from "./AddExpenseModal";
import { formatRwf } from "../../utils/format";

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addExpenseOpen, setAddExpenseOpen] = useState(false);

    const loadExpenses = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getExpenses();

            setExpenses(data);
        } catch (error) {
            console.error(
                "Failed to load expenses:",
                error
            );

            setError(
                "Failed to load expenses. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadExpenses();
    }, []);

    const filteredExpenses = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return expenses;
        }

        return expenses.filter((expense) => {
            return (
                expense.category
                    .toLowerCase()
                    .includes(query) ||
                expense.notes
                    ?.toLowerCase()
                    .includes(query) ||
                expense.paymentMethod
                    .toLowerCase()
                    .includes(query)
            );
        });
    }, [expenses, search]);

    const totalExpenses = useMemo(() => {
        return filteredExpenses.reduce(
            (total, expense) =>
                total + expense.amount,
            0
        );
    }, [filteredExpenses]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Expenses
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track and manage your business expenses.
                    </p>
                </div>

                <button
            type="button"
            onClick={() => setAddExpenseOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
        >
            <Plus size={18} />
            Add Expense
        </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Card>
                    <p className="text-sm text-slate-500">
                        Total Expenses
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {formatRwf(totalExpenses)}
                    </p>
                </Card>

                <Card>
                    <p className="text-sm text-slate-500">
                        Expense Records
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {filteredExpenses.length}
                    </p>
                </Card>
            </div>

            {/* Expense list */}
            <Card>
                <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Expense Records
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            All recorded business expenses.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search expenses..."
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading expenses...
                    </div>
                ) : error ? (
                    <div className="py-12 text-center text-sm text-red-600">
                        {error}
                    </div>
                ) : filteredExpenses.length === 0 ? (
                    <div className="py-12 text-center">
                        <p className="text-sm font-medium text-slate-700">
                            No expenses found.
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Start by recording your first business expense.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-200">
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Date
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Category
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Notes
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Payment
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium text-slate-500">
                                        Amount
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredExpenses.map(
                                    (expense) => (
                                        <tr
                                            key={expense.id}
                                            className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                                                {new Date(
                                                    expense.expenseDate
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
                                                <span className="font-medium text-slate-900">
                                                    {expense.category}
                                                </span>
                                            </td>

                                            <td className="max-w-xs px-4 py-3 text-slate-600">
                                                {expense.notes || "—"}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                                                        expense.paymentMethod ===
                                                        "CASH"
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-yellow-100 text-yellow-800"
                                                    }`}
                                                >
                                                    {expense.paymentMethod ===
                                                    "MTN_MOMO"
                                                        ? "MTN MoMo"
                                                        : "Cash"}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                                                {formatRwf(
                                                    expense.amount
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            {addExpenseOpen && (
        <AddExpenseModal
        onClose={() => setAddExpenseOpen(false)}
        onCreated={loadExpenses}
        />
        )}
        </div>
    );
}