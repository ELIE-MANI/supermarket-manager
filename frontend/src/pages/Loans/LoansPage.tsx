import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import Card from "../../components/ui/Card";
import {
    getLoans,
    type Loan,
} from "../../api/loans.api";
import AddLoanModal from "./AddLoanModal";
import LoanDetailsModal from "./LoanDetailsModal";
import { formatRwf } from "../../utils/format";

export default function LoansPage() {
    const [loans, setLoans] = useState<Loan[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addLoanOpen, setAddLoanOpen] = useState(false);
    const [selectedLoanId, setSelectedLoanId] =
    useState<string | null>(null);

    const loadLoans = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getLoans();

            setLoans(data);
        } catch (error) {
            console.error(
                "Failed to load loans:",
                error
            );

            setError(
                "Failed to load loans. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLoans();
    }, []);

    const filteredLoans = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return loans;
        }

        return loans.filter((loan) => {
            return (
                loan.lender
                    .toLowerCase()
                    .includes(query) ||
                loan.status
                    .toLowerCase()
                    .includes(query) ||
                loan.paymentMethod
                    .toLowerCase()
                    .includes(query)
            );
        });
    }, [loans, search]);

    const totalBorrowed = useMemo(() => {
        return loans.reduce(
            (total, loan) => total + loan.amount,
            0
        );
    }, [loans]);

    const totalPaid = useMemo(() => {
        return loans.reduce(
            (total, loan) => total + loan.totalPaid,
            0
        );
    }, [loans]);

    const totalOutstanding = useMemo(() => {
        return loans.reduce(
            (total, loan) =>
                total + loan.remainingBalance,
            0
        );
    }, [loans]);

    const activeLoans = useMemo(() => {
        return loans.filter(
            (loan) => loan.status === "ACTIVE"
        ).length;
    }, [loans]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Loans
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track borrowed money and repayments.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setAddLoanOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                    <Plus size={18} />
                    Add Loan
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <p className="text-sm text-slate-500">
                        Total Borrowed
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {formatRwf(totalBorrowed)}
                    </p>
                </Card>

                <Card>
                    <p className="text-sm text-slate-500">
                        Total Repaid
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {formatRwf(totalPaid)}
                    </p>
                </Card>

                <Card>
                    <p className="text-sm text-slate-500">
                        Outstanding Debt
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-red-600">
                        {formatRwf(totalOutstanding)}
                    </p>
                </Card>

                <Card>
                    <p className="text-sm text-slate-500">
                        Active Loans
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {activeLoans}
                    </p>
                </Card>
            </div>

            {/* Loan table */}
            <Card>
                <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Loan Records
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            All loans received by the business.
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
                            placeholder="Search loans..."
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                        Loading loans...
                    </div>
                ) : error ? (
                    <div className="py-12 text-center text-sm text-red-600">
                        {error}
                    </div>
                ) : filteredLoans.length === 0 ? (
                    <div className="py-12 text-center">
                        <p className="text-sm font-medium text-slate-700">
                            No loans found.
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Start by recording a business loan.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-200">
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Lender
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Date
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium text-slate-500">
                                        Amount
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium text-slate-500">
                                        Paid
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium text-slate-500">
                                        Outstanding
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Method
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium text-slate-500">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium text-slate-500">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLoans.map((loan) => (
                                    <tr
                                        key={loan.id}
                                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                                    >
                                        <td className="px-4 py-3 font-medium text-slate-900">
                                            {loan.lender}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                                            {new Date(
                                                loan.loanDate
                                            ).toLocaleDateString(
                                                "en-RW",
                                                {
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                }
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                                            {formatRwf(
                                                loan.amount
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                                            {formatRwf(
                                                loan.totalPaid
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                                            {formatRwf(
                                                loan.remainingBalance
                                            )}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className="inline-flex rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
                                                {loan.paymentMethod === "MTN_MOMO"
                                                    ? "MTN MoMo"
                                                    : loan.paymentMethod === "CASH"
                                                        ? "Cash"
                                                        : "—"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                                                    loan.status ===
                                                    "PAID"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-orange-100 text-orange-700"
                                                }`}
                                            >
                                                {loan.status ===
                                                "PAID"
                                                    ? "Paid"
                                                    : "Active"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedLoanId(loan.id)
                                                }
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            {addLoanOpen && (
            <AddLoanModal
                onClose={() => setAddLoanOpen(false)}
                onCreated={loadLoans}
            />
            )}
            {selectedLoanId && (
            <LoanDetailsModal
                loanId={selectedLoanId}
                onClose={() =>
                    setSelectedLoanId(null)
                }
                onUpdated={loadLoans}
            />
            )}
        </div>

    );
}