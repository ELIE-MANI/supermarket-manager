import { Plus, Receipt, Search, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { MobileRecord, RecordField } from "../../components/ui/MobileRecord";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import {
    getExpenses,
    type Expense,
} from "../../api/expenses.api";
import AddExpenseModal from "./AddExpenseModal";
import { formatRwf } from "../../utils/format";

function formatExpenseDate(date: string) {
    return new Date(date).toLocaleDateString("en-RW", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function PaymentBadge({ method }: { method: Expense["paymentMethod"] }) {
    const colors = method === "CASH"
        ? "bg-green-100 text-green-700"
        : "bg-yellow-100 text-yellow-800";

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${colors}`}>
            {method === "MTN_MOMO" ? "MTN MoMo" : "Cash"}
        </span>
    );
}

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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        Expenses
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track and manage your business expenses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setAddExpenseOpen(true)}
                    className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 sm:w-auto"
                >
                    <Plus size={18} />
                    Add Expense
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <StatCard
                    title="Total Expenses"
                    value={formatRwf(totalExpenses)}
                    icon={Wallet}
                />
                <StatCard
                    title="Expense Records"
                    value={String(filteredExpenses.length)}
                    icon={Receipt}
                />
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

                    <div className="relative min-w-0 w-full sm:w-72">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            aria-label="Search expenses"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search expenses..."
                            className="min-h-11 w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-base sm:text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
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
                    <>
                        <div className="mt-4 space-y-3 md:hidden">
                            {filteredExpenses.map((expense) => (
                                <MobileRecord key={expense.id} className="space-y-3">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <h3 className="min-w-0 flex-1 wrap-anywhere font-semibold text-slate-900">
                                            {expense.category}
                                        </h3>
                                        <PaymentBadge method={expense.paymentMethod} />
                                    </div>
                                    <dl className="flex flex-wrap justify-between gap-3">
                                        <RecordField label="Date" value={formatExpenseDate(expense.expenseDate)} />
                                        <RecordField label="Amount" value={formatRwf(expense.amount)} />
                                    </dl>
                                    <p className="whitespace-pre-wrap wrap-anywhere text-sm text-slate-600">
                                        {expense.notes || "—"}
                                    </p>
                                </MobileRecord>
                            ))}
                        </div>

                        <div className="hidden min-w-0 overflow-x-auto md:block">
                            <table className="w-full min-w-170 text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 font-medium">Category</th>
                                        <th className="px-4 py-3 font-medium">Notes</th>
                                        <th className="px-4 py-3 font-medium">Payment</th>
                                        <th className="px-4 py-3 text-right font-medium">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredExpenses.map((expense) => (
                                        <tr
                                            key={expense.id}
                                            className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                                                {formatExpenseDate(expense.expenseDate)}
                                            </td>
                                            <td className="wrap-anywhere px-4 py-3 font-medium text-slate-900">
                                                {expense.category}
                                            </td>
                                            <td className="max-w-xs whitespace-pre-wrap wrap-anywhere px-4 py-3 text-slate-600">
                                                {expense.notes || "—"}
                                            </td>
                                            <td className="px-4 py-3">
                                                <PaymentBadge method={expense.paymentMethod} />
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                                                {formatRwf(expense.amount)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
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
