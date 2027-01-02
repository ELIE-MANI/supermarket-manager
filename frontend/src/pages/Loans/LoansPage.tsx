import { Banknote, CheckCircle, Eye, Landmark, Plus, Search, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { MobileRecord, RecordField } from "../../components/ui/MobileRecord";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import {
    getLoans,
    type Loan,
} from "../../api/loans.api";
import AddLoanModal from "./AddLoanModal";
import LoanDetailsModal from "./LoanDetailsModal";
import { formatRwf } from "../../utils/format";

function formatLoanDate(date: string) {
    return new Date(date).toLocaleDateString("en-RW", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function LoanStatusBadge({ status }: { status: Loan["status"] }) {
    const colors = status === "PAID"
        ? "bg-green-100 text-green-700"
        : "bg-orange-100 text-orange-700";

    return (
        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${colors}`}>
            {status === "PAID" ? "Paid" : "Active"}
        </span>
    );
}

function ReceivingMethod({ method }: { method: Loan["paymentMethod"] }) {
    return (
        <span className="inline-flex whitespace-nowrap rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
            {method === "MTN_MOMO" ? "MTN MoMo" : method === "CASH" ? "Cash" : "—"}
        </span>
    );
}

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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        Loans
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track borrowed money and repayments.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setAddLoanOpen(true)}
                    className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 sm:w-auto"
                >
                    <Plus size={18} />
                    Add Loan
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <StatCard title="Total Borrowed" value={formatRwf(totalBorrowed)} icon={Landmark} />
                <StatCard title="Total Repaid" value={formatRwf(totalPaid)} icon={CheckCircle} />
                <StatCard title="Outstanding Debt" value={formatRwf(totalOutstanding)} icon={Wallet} />
                <StatCard title="Active Loans" value={String(activeLoans)} icon={Banknote} />
            </div>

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

                    <div className="relative min-w-0 w-full sm:w-72">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            aria-label="Search loans by lender, status or method"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search loans..."
                            className="min-h-11 w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-base sm:text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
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
                    <>
                        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:hidden">
                            {filteredLoans.map((loan) => (
                                <MobileRecord key={loan.id} className="flex flex-col gap-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="min-w-0 wrap-anywhere font-semibold text-slate-900">
                                            {loan.lender}
                                        </h3>
                                        <LoanStatusBadge status={loan.status} />
                                    </div>
                                    <dl className="grid grid-cols-2 gap-3">
                                        <RecordField label="Date" value={formatLoanDate(loan.loanDate)} />
                                        <RecordField label="Method" value={<ReceivingMethod method={loan.paymentMethod} />} />
                                        <RecordField label="Amount" value={formatRwf(loan.amount)} />
                                        <RecordField label="Paid" value={formatRwf(loan.totalPaid)} />
                                        <RecordField
                                            label="Outstanding"
                                            value={formatRwf(loan.remainingBalance)}
                                            className="col-span-2 rounded-lg bg-slate-50 p-2"
                                        />
                                    </dl>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedLoanId(loan.id)}
                                        className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        <Eye size={16} />
                                        View Details
                                    </button>
                                </MobileRecord>
                            ))}
                        </div>

                        <div className="hidden min-w-0 overflow-x-auto lg:block">
                            <table className="w-full min-w-220 text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="px-4 py-3 font-medium">Lender</th>
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 text-right font-medium">Amount</th>
                                        <th className="px-4 py-3 text-right font-medium">Paid</th>
                                        <th className="px-4 py-3 text-right font-medium">Outstanding</th>
                                        <th className="px-4 py-3 font-medium">Method</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 text-right font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="tabular-nums text-slate-700">
                                    {filteredLoans.map((loan) => (
                                        <tr key={loan.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                            <td className="min-w-32 wrap-anywhere px-4 py-3 font-medium text-slate-900">
                                                {loan.lender}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">{formatLoanDate(loan.loanDate)}</td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right">{formatRwf(loan.amount)}</td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right">{formatRwf(loan.totalPaid)}</td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                                                {formatRwf(loan.remainingBalance)}
                                            </td>
                                            <td className="px-4 py-3"><ReceivingMethod method={loan.paymentMethod} /></td>
                                            <td className="px-4 py-3"><LoanStatusBadge status={loan.status} /></td>
                                            <td className="px-4 py-2 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedLoanId(loan.id)}
                                                    className="min-h-11 rounded-lg px-3 font-medium hover:bg-slate-100"
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </Card>

            {addLoanOpen && (
                <AddLoanModal onClose={() => setAddLoanOpen(false)} onCreated={loadLoans} />
            )}
            {selectedLoanId && (
                <LoanDetailsModal
                    key={selectedLoanId}
                    loanId={selectedLoanId}
                    onClose={() => setSelectedLoanId(null)}
                    onUpdated={loadLoans}
                />
            )}
        </div>
    );
}
