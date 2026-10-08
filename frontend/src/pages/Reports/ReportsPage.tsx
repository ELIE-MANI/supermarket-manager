import {
    AlertTriangle,
    BarChart3,
    CalendarDays,
    CreditCard,
    DollarSign,
    Package,
    ShoppingCart,
    TrendingDown,
    TrendingUp,
    Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
    getDebtReport,
    getExpenseReport,
    getProfitReport,
    getReportSummary,
    getSalesReport,
    getStockMovementReport,
    getStockReport,
    type DebtReport,
    type ExpenseReport,
    type ProfitReport,
    type ReportSummary,
    type SalesReport,
    type StockMovementReport,
    type StockReport,
} from "../../api/reports.api";

import type { DateRange } from "../../types/date-range";
import { formatRwf } from "../../utils/format";

type ReportTab =
    | "summary"
    | "sales"
    | "expenses"
    | "profit"
    | "stock"
    | "debt"
    | "stock-movement";

const tabs: {
    id: ReportTab;
    label: string;
}[] = [
    {
        id: "summary",
        label: "Summary",
    },
    {
        id: "sales",
        label: "Sales",
    },
    {
        id: "expenses",
        label: "Expenses",
    },
    {
        id: "profit",
        label: "Profit",
    },
    {
        id: "stock",
        label: "Stock",
    },
    {
        id: "debt",
        label: "Debt",
    },
    {
        id: "stock-movement",
        label: "Stock Movement",
    },
];

function getToday(): string {
    return new Date().toISOString().slice(0, 10);
}

function getMonthStart(): string {
    const date = new Date();

    return new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    )
        .toISOString()
        .slice(0, 10);
}

function formatDate(date: string): string {
    return new Intl.DateTimeFormat("en-RW", {
        dateStyle: "medium",
    }).format(new Date(date));
}

function StatCard({
    title,
    value,
    icon: Icon,
    positive,
}: {
    title: string;
    value: string;
    icon: typeof DollarSign;
    positive?: boolean;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>

                    <p
                        className={`mt-2 text-2xl font-bold ${
                            positive === true
                                ? "text-emerald-600"
                                : positive === false
                                  ? "text-red-600"
                                  : "text-slate-900"
                        }`}
                    >
                        {value}
                    </p>
                </div>

                <div className="rounded-lg bg-slate-100 p-3">
                    <Icon className="h-5 w-5 text-slate-600" />
                </div>
            </div>
        </div>
    );
}

function SectionTitle({
    title,
    description,
}: {
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
                {title}
            </h2>

            {description && (
                <p className="mt-1 text-sm text-slate-500">
                    {description}
                </p>
            )}
        </div>
    );
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">
                {message}
            </p>
        </div>
    );
}

function ReportsPage() {
    const [activeTab, setActiveTab] =
        useState<ReportTab>("summary");

    const [dateRange, setDateRange] =
        useState<DateRange>({
            startDate: getMonthStart(),
            endDate: getToday(),
        });

    const [summary, setSummary] =
        useState<ReportSummary | null>(null);

    const [sales, setSales] =
        useState<SalesReport | null>(null);

    const [expenses, setExpenses] =
        useState<ExpenseReport | null>(null);

    const [profit, setProfit] =
        useState<ProfitReport | null>(null);

    const [stock, setStock] =
        useState<StockReport | null>(null);

    const [debt, setDebt] =
        useState<DebtReport | null>(null);

    const [stockMovement, setStockMovement] =
        useState<StockMovementReport | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    async function loadReport() {
        try {
            setLoading(true);
            setError("");

            switch (activeTab) {
                case "summary":
                    setSummary(
                        await getReportSummary(dateRange)
                    );
                    break;

                case "sales":
                    setSales(
                        await getSalesReport(dateRange)
                    );
                    break;

                case "expenses":
                    setExpenses(
                        await getExpenseReport(dateRange)
                    );
                    break;

                case "profit":
                    setProfit(
                        await getProfitReport(dateRange)
                    );
                    break;

                case "stock":
                    setStock(
                        await getStockReport()
                    );
                    break;

                case "debt":
                    setDebt(
                        await getDebtReport()
                    );
                    break;

                case "stock-movement":
                    setStockMovement(
                        await getStockMovementReport(
                            dateRange
                        )
                    );
                    break;
            }
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                    "Failed to load report."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReport();
    }, [activeTab]);

    function handleApplyDateRange() {
        loadReport();
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-slate-900 p-2">
                        <BarChart3 className="h-5 w-5 text-white" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Reports
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Analyze sales, expenses, profit,
                            stock and debt.
                        </p>
                    </div>
                </div>
            </div>

            {/* Date range */}
            {activeTab !== "stock" &&
                activeTab !== "debt" && (
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                            <div className="flex-1">
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Start date
                                </label>

                                <div className="relative">
                                    <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        type="date"
                                        value={
                                            dateRange.startDate
                                        }
                                        onChange={(event) =>
                                            setDateRange(
                                                (current) => ({
                                                    ...current,
                                                    startDate:
                                                        event.target
                                                            .value,
                                                })
                                            )
                                        }
                                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-500"
                                    />
                                </div>
                            </div>

                            <div className="flex-1">
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    End date
                                </label>

                                <div className="relative">
                                    <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        type="date"
                                        value={
                                            dateRange.endDate
                                        }
                                        onChange={(event) =>
                                            setDateRange(
                                                (current) => ({
                                                    ...current,
                                                    endDate:
                                                        event.target
                                                            .value,
                                                })
                                            )
                                        }
                                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-500"
                                    />
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={
                                    handleApplyDateRange
                                }
                                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                )}

            {/* Tabs */}
            <div className="overflow-x-auto">
                <div className="flex min-w-max gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() =>
                                setActiveTab(tab.id)
                            }
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                activeTab === tab.id
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                    <p className="text-sm text-slate-500">
                        Loading report...
                    </p>
                </div>
            )}

            {/* Summary */}
            {!loading &&
                activeTab === "summary" &&
                summary && (
                    <SummaryReport report={summary} />
                )}

            {/* Sales */}
            {!loading &&
                activeTab === "sales" &&
                sales && (
                    <SalesReportView report={sales} />
                )}

            {/* Expenses */}
            {!loading &&
                activeTab === "expenses" &&
                expenses && (
                    <ExpenseReportView report={expenses} />
                )}

            {/* Profit */}
            {!loading &&
                activeTab === "profit" &&
                profit && (
                    <ProfitReportView report={profit} />
                )}

            {/* Stock */}
            {!loading &&
                activeTab === "stock" &&
                stock && (
                    <StockReportView report={stock} />
                )}

            {/* Debt */}
            {!loading &&
                activeTab === "debt" &&
                debt && (
                    <DebtReportView report={debt} />
                )}

            {/* Stock Movement */}
            {!loading &&
                activeTab === "stock-movement" &&
                stockMovement && (
                    <StockMovementReportView
                        report={stockMovement}
                    />
                )}
        </div>
    );
}

/* =========================================================
   SUMMARY VIEW
========================================================= */

function SummaryReport({
    report,
}: {
    report: ReportSummary;
}) {
    return (
        <div className="space-y-6">
            <div>
                <SectionTitle
                    title="Business summary"
                    description={`${report.period.startDate} to ${report.period.endDate}`}
                />

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Revenue"
                        value={formatRwf(
                            report.sales.revenue
                        )}
                        icon={DollarSign}
                    />

                    <StatCard
                        title="Cost of Goods Sold"
                        value={formatRwf(
                            report.sales.costOfGoodsSold
                        )}
                        icon={ShoppingCart}
                    />

                    <StatCard
                        title="Gross Profit"
                        value={formatRwf(
                            report.sales.grossProfit
                        )}
                        icon={TrendingUp}
                        positive={
                            report.sales.grossProfit >= 0
                        }
                    />

                    <StatCard
                        title="Net Profit"
                        value={formatRwf(
                            report.netProfit
                        )}
                        icon={
                            report.netProfit >= 0
                                ? TrendingUp
                                : TrendingDown
                        }
                        positive={
                            report.netProfit >= 0
                        }
                    />
                </div>
            </div>

            <div>
                <SectionTitle title="Expenses" />

                <div className="grid gap-4 md:grid-cols-2">
                    <StatCard
                        title="Total Operating Expenses"
                        value={formatRwf(
                            report.expenses.total
                        )}
                        icon={Wallet}
                    />
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   SALES VIEW
========================================================= */

function SalesReportView({
    report,
}: {
    report: SalesReport;
}) {
    return (
        <div className="space-y-6">
            <SectionTitle
                title="Sales report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                <StatCard
                    title="Total Revenue"
                    value={formatRwf(
                        report.summary.totalRevenue
                    )}
                    icon={DollarSign}
                />

                <StatCard
                    title="Number of Sales"
                    value={String(
                        report.summary.numberOfSales
                    )}
                    icon={ShoppingCart}
                />

                <StatCard
                    title="Cash Sales"
                    value={formatRwf(
                        report.summary.cashSales
                    )}
                    icon={Wallet}
                />

                <StatCard
                    title="MTN MoMo Sales"
                    value={formatRwf(
                        report.summary.mtnMomoSales
                    )}
                    icon={CreditCard}
                />

                <StatCard
                    title="Credit Sales"
                    value={formatRwf(
                        report.summary.creditSales
                    )}
                    icon={CreditCard}
                />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-900">
                        Product performance
                    </h3>
                </div>

                {report.products.length === 0 ? (
                    <EmptyState message="No sales found for this period." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">
                                        Product
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Qty Sold
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Revenue
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        COGS
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Gross Profit
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {report.products.map(
                                    (product) => (
                                        <tr
                                            key={
                                                product.productId
                                            }
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="font-medium text-slate-900">
                                                    {
                                                        product.productName
                                                    }
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {
                                                    product.quantitySold
                                                }
                                            </td>

                                            <td className="px-5 py-4">
                                                {formatRwf(
                                                    product.revenue
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {formatRwf(
                                                    product.costOfGoodsSold
                                                )}
                                            </td>

                                            <td
                                                className={`px-5 py-4 font-medium ${
                                                    product.grossProfit >=
                                                    0
                                                        ? "text-emerald-600"
                                                        : "text-red-600"
                                                }`}
                                            >
                                                {formatRwf(
                                                    product.grossProfit
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

/* =========================================================
   EXPENSE VIEW
========================================================= */

function ExpenseReportView({
    report,
}: {
    report: ExpenseReport;
}) {
    return (
        <div className="space-y-6">
            <SectionTitle
                title="Expense report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Expenses"
                    value={formatRwf(
                        report.summary.totalExpenses
                    )}
                    icon={Wallet}
                />

                <StatCard
                    title="Number of Expenses"
                    value={String(
                        report.summary.numberOfExpenses
                    )}
                    icon={BarChart3}
                />

                <StatCard
                    title="Cash Expenses"
                    value={formatRwf(
                        report.summary.cashExpenses
                    )}
                    icon={Wallet}
                />

                <StatCard
                    title="MTN MoMo Expenses"
                    value={formatRwf(
                        report.summary.mtnMomoExpenses
                    )}
                    icon={CreditCard}
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-5">
                        <h3 className="font-semibold text-slate-900">
                            Expenses by category
                        </h3>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {report.categories.length ===
                        0 ? (
                            <EmptyState message="No expense categories found." />
                        ) : (
                            report.categories.map(
                                (category) => (
                                    <div
                                        key={
                                            category.category
                                        }
                                        className="flex items-center justify-between px-5 py-4"
                                    >
                                        <span className="text-sm text-slate-600">
                                            {
                                                category.category
                                            }
                                        </span>

                                        <span className="font-medium text-slate-900">
                                            {formatRwf(
                                                category.total
                                            )}
                                        </span>
                                    </div>
                                )
                            )
                        )}
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-5">
                        <h3 className="font-semibold text-slate-900">
                            Expense records
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-5 py-3">
                                        Date
                                    </th>
                                    <th className="px-5 py-3">
                                        Category
                                    </th>
                                    <th className="px-5 py-3">
                                        Amount
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {report.expenses.map(
                                    (expense) => (
                                        <tr
                                            key={expense.id}
                                        >
                                            <td className="px-5 py-4 text-slate-600">
                                                {formatDate(
                                                    expense.expenseDate
                                                )}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-slate-900">
                                                {
                                                    expense.category
                                                }
                                            </td>

                                            <td className="px-5 py-4 font-medium">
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
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   PROFIT VIEW
========================================================= */

function ProfitReportView({
    report,
}: {
    report: ProfitReport;
}) {
    return (
        <div className="space-y-6">
            <SectionTitle
                title="Profit report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Revenue"
                    value={formatRwf(
                        report.revenue.total
                    )}
                    icon={DollarSign}
                />

                <StatCard
                    title="COGS"
                    value={formatRwf(
                        report.costOfGoodsSold
                    )}
                    icon={ShoppingCart}
                />

                <StatCard
                    title="Gross Profit"
                    value={formatRwf(
                        report.grossProfit
                    )}
                    icon={TrendingUp}
                    positive={
                        report.grossProfit >= 0
                    }
                />

                <StatCard
                    title="Operating Expenses"
                    value={formatRwf(
                        report.operatingExpenses
                    )}
                    icon={Wallet}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <StatCard
                    title="Net Profit"
                    value={formatRwf(
                        report.netProfit
                    )}
                    icon={
                        report.netProfit >= 0
                            ? TrendingUp
                            : TrendingDown
                    }
                    positive={
                        report.netProfit >= 0
                    }
                />

                <StatCard
                    title="Net Profit Margin"
                    value={`${report.netProfitMargin.toFixed(
                        2
                    )}%`}
                    icon={BarChart3}
                    positive={
                        report.netProfitMargin >= 0
                    }
                />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900">
                    Margin analysis
                </h3>

                <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <div>
                        <p className="text-sm text-slate-500">
                            Gross profit margin
                        </p>

                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            {report.grossProfitMargin.toFixed(
                                2
                            )}
                            %
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Net profit margin
                        </p>

                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            {report.netProfitMargin.toFixed(
                                2
                            )}
                            %
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   STOCK VIEW
========================================================= */

function StockReportView({
    report,
}: {
    report: StockReport;
}) {
    return (
        <div className="space-y-6">
            <SectionTitle
                title="Stock report"
                description="Current inventory position."
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Products"
                    value={String(
                        report.summary.totalProducts
                    )}
                    icon={Package}
                />

                <StatCard
                    title="Stock Units"
                    value={String(
                        report.summary.totalStockUnits
                    )}
                    icon={Package}
                />

                <StatCard
                    title="Stock Value"
                    value={formatRwf(
                        report.summary.totalStockValue
                    )}
                    icon={DollarSign}
                />

                <StatCard
                    title="Potential Revenue"
                    value={formatRwf(
                        report.summary.potentialRevenue
                    )}
                    icon={TrendingUp}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <StatCard
                    title="Potential Gross Profit"
                    value={formatRwf(
                        report.summary.potentialGrossProfit
                    )}
                    icon={TrendingUp}
                    positive
                />

                <StatCard
                    title="Low Stock"
                    value={String(
                        report.summary.lowStockProducts
                    )}
                    icon={AlertTriangle}
                />

                <StatCard
                    title="Out of Stock"
                    value={String(
                        report.summary.outOfStockProducts
                    )}
                    icon={AlertTriangle}
                />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-900">
                        Current inventory
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-5 py-3">
                                    Product
                                </th>
                                <th className="px-5 py-3">
                                    SKU
                                </th>
                                <th className="px-5 py-3">
                                    Stock
                                </th>
                                <th className="px-5 py-3">
                                    Buying Price
                                </th>
                                <th className="px-5 py-3">
                                    Selling Price
                                </th>
                                <th className="px-5 py-3">
                                    Stock Value
                                </th>
                                <th className="px-5 py-3">
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {report.products.map(
                                (product) => (
                                    <tr
                                        key={
                                            product.productId
                                        }
                                    >
                                        <td className="px-5 py-4 font-medium text-slate-900">
                                            {
                                                product.productName
                                            }
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {product.sku}
                                        </td>

                                        <td className="px-5 py-4">
                                            {
                                                product.currentStock
                                            }
                                        </td>

                                        <td className="px-5 py-4">
                                            {formatRwf(
                                                product.buyingPrice
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            {formatRwf(
                                                product.sellingPrice
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            {formatRwf(
                                                product.stockValue
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    product.status ===
                                                    "IN_STOCK"
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : product.status ===
                                                            "LOW_STOCK"
                                                          ? "bg-amber-100 text-amber-700"
                                                          : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {product.status.replace(
                                                    "_",
                                                    " "
                                                )}
                                            </span>
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   DEBT VIEW
========================================================= */

function DebtReportView({
    report,
}: {
    report: DebtReport;
}) {
    return (
        <div className="space-y-6">
            <SectionTitle
                title="Debt report"
                description="Customer credit and business loans."
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Customer Credit"
                    value={formatRwf(
                        report.summary.totalCustomerCredit
                    )}
                    icon={CreditCard}
                />

                <StatCard
                    title="Customer Payments"
                    value={formatRwf(
                        report.summary.totalCustomerPayments
                    )}
                    icon={Wallet}
                />

                <StatCard
                    title="Customer Outstanding"
                    value={formatRwf(
                        report.summary.totalCustomerOutstanding
                    )}
                    icon={AlertTriangle}
                />

                <StatCard
                    title="Outstanding Loans"
                    value={formatRwf(
                        report.summary.totalLoanOutstanding
                    )}
                    icon={TrendingDown}
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-5">
                        <h3 className="font-semibold text-slate-900">
                            Customer debts
                        </h3>
                    </div>

                    {report.customers.length ===
                    0 ? (
                        <EmptyState message="No customers found." />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">
                                            Customer
                                        </th>
                                        <th className="px-5 py-3">
                                            Credit
                                        </th>
                                        <th className="px-5 py-3">
                                            Paid
                                        </th>
                                        <th className="px-5 py-3">
                                            Outstanding
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {report.customers.map(
                                        (customer) => (
                                            <tr
                                                key={
                                                    customer.customerId
                                                }
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-medium text-slate-900">
                                                        {
                                                            customer.customerName
                                                        }
                                                    </div>

                                                    {customer.phone && (
                                                        <div className="text-xs text-slate-500">
                                                            {
                                                                customer.phone
                                                            }
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatRwf(
                                                        customer.totalCreditSales
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatRwf(
                                                        customer.totalPayments
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 font-medium text-red-600">
                                                    {formatRwf(
                                                        customer.outstandingBalance
                                                    )}
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-5">
                        <h3 className="font-semibold text-slate-900">
                            Business loans
                        </h3>
                    </div>

                    {report.loans.length === 0 ? (
                        <EmptyState message="No loans found." />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">
                                            Lender
                                        </th>
                                        <th className="px-5 py-3">
                                            Borrowed
                                        </th>
                                        <th className="px-5 py-3">
                                            Paid
                                        </th>
                                        <th className="px-5 py-3">
                                            Remaining
                                        </th>
                                        <th className="px-5 py-3">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {report.loans.map(
                                        (loan) => (
                                            <tr
                                                key={
                                                    loan.loanId
                                                }
                                            >
                                                <td className="px-5 py-4 font-medium text-slate-900">
                                                    {
                                                        loan.lender
                                                    }
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatRwf(
                                                        loan.originalAmount
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatRwf(
                                                        loan.totalPaid
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 font-medium">
                                                    {formatRwf(
                                                        loan.remainingBalance
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                            loan.status ===
                                                            "PAID"
                                                                ? "bg-emerald-100 text-emerald-700"
                                                                : "bg-amber-100 text-amber-700"
                                                        }`}
                                                    >
                                                        {
                                                            loan.status
                                                        }
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   STOCK MOVEMENT VIEW
========================================================= */

function StockMovementReportView({
    report,
}: {
    report: StockMovementReport;
}) {
    return (
        <div className="space-y-6">
            <SectionTitle
                title="Stock movement report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                <StatCard
                    title="Purchases"
                    value={String(
                        report.summary.totalPurchases
                    )}
                    icon={Package}
                />

                <StatCard
                    title="Sales"
                    value={String(
                        report.summary.totalSales
                    )}
                    icon={ShoppingCart}
                />

                <StatCard
                    title="Adjustments In"
                    value={String(
                        report.summary.totalAdjustmentsIn
                    )}
                    icon={TrendingUp}
                />

                <StatCard
                    title="Adjustments Out"
                    value={String(
                        report.summary.totalAdjustmentsOut
                    )}
                    icon={TrendingDown}
                />

                <StatCard
                    title="Net Movement"
                    value={String(
                        report.summary.netMovement
                    )}
                    icon={BarChart3}
                    positive={
                        report.summary.netMovement >= 0
                    }
                />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-900">
                        Movement by product
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-5 py-3">
                                    Product
                                </th>
                                <th className="px-5 py-3">
                                    Purchases
                                </th>
                                <th className="px-5 py-3">
                                    Sales
                                </th>
                                <th className="px-5 py-3">
                                    Adjust In
                                </th>
                                <th className="px-5 py-3">
                                    Adjust Out
                                </th>
                                <th className="px-5 py-3">
                                    Net
                                </th>
                                <th className="px-5 py-3">
                                    Current Stock
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {report.products.map(
                                (product) => (
                                    <tr
                                        key={
                                            product.productId
                                        }
                                    >
                                        <td className="px-5 py-4">
                                            <div className="font-medium text-slate-900">
                                                {
                                                    product.productName
                                                }
                                            </div>

                                            <div className="text-xs text-slate-500">
                                                {product.sku}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            {
                                                product.purchases
                                            }
                                        </td>

                                        <td className="px-5 py-4">
                                            {
                                                product.sales
                                            }
                                        </td>

                                        <td className="px-5 py-4">
                                            {
                                                product.adjustmentsIn
                                            }
                                        </td>

                                        <td className="px-5 py-4">
                                            {
                                                product.adjustmentsOut
                                            }
                                        </td>

                                        <td
                                            className={`px-5 py-4 font-medium ${
                                                product.netMovement >=
                                                0
                                                    ? "text-emerald-600"
                                                    : "text-red-600"
                                            }`}
                                        >
                                            {
                                                product.netMovement
                                            }
                                        </td>

                                        <td className="px-5 py-4 font-medium">
                                            {
                                                product.currentStock
                                            }
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ReportsPage;