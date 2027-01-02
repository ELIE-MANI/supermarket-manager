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
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import ReportRecords from "./ReportRecords";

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

function SectionTitle({
    title,
    description,
}: {
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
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
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-3 py-6 sm:p-10 text-center">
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-start sm:items-center gap-3">
                    <div className="shrink-0 rounded-lg bg-slate-900 p-2">
                        <BarChart3 className="h-5 w-5 text-white" />
                    </div>

                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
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
                    <Card>
                        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                            {(["startDate", "endDate"] as const).map((field) => (
                                <label key={field} className="min-w-0 text-sm font-medium text-slate-700">
                                    {field === "startDate" ? "Start date" : "End date"}
                                    <span className="relative mt-1 block">
                                        <CalendarDays
                                            aria-hidden="true"
                                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            type="date"
                                            value={dateRange[field]}
                                            onChange={(event) => {
                                                const value = event.target.value;
                                                setDateRange((current) => ({ ...current, [field]: value }));
                                            }}
                                            className="min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-base font-normal outline-none focus:border-slate-500 sm:text-sm"
                                        />
                                    </span>
                                </label>
                            ))}
                            <button
                                type="button"
                                onClick={
                                    handleApplyDateRange
                                }
                                className="min-h-11 w-full rounded-lg sm:w-auto bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                            >
                                Apply
                            </button>
                        </div>
                    </Card>
                )}

            {/* Tabs */}
            <nav
                aria-label="Report sections"
                className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-sm sm:flex sm:flex-wrap sm:gap-2"
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        aria-pressed={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`min-h-11 rounded-lg px-1 py-2 text-xs font-medium transition last:col-span-full sm:px-3 sm:text-sm lg:px-4 ${
                            activeTab === tab.id
                                ? "bg-slate-900 text-white"
                                : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>

            {/* Error */}
            {error && (
                <div role="alert" className="wrap-anywhere rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                    <p role="status" className="text-sm text-slate-500">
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <div>
                <SectionTitle
                    title="Business summary"
                    description={`${report.period.startDate} to ${report.period.endDate}`}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <SectionTitle
                title="Sales report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-5">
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

            <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-3 sm:p-5">
                    <h3 className="font-semibold text-slate-900">
                        Product performance
                    </h3>
                </div>

                {report.products.length === 0 ? (
                    <EmptyState message="No sales found for this period." />
                ) : (
                    <div
                        role="region"
                        aria-label="Product performance"
                        tabIndex={0}
                        className="min-w-0 overflow-x-auto"
                    >
                        <table className="w-full min-w-165 text-left tabular-nums text-sm [&_td:not(:first-child)]:whitespace-nowrap">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="sticky left-0 w-28 bg-slate-50 px-3 sm:w-44 sm:px-5 py-3 font-medium">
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
                                            <td className="sticky left-0 w-28 wrap-anywhere bg-white px-3 sm:w-44 sm:px-5 py-4">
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <SectionTitle
                title="Expense report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-6">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-3 sm:p-5">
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
                                        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 wrap-anywhere p-3 tabular-nums sm:px-5 sm:py-4"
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

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-3 sm:p-5">
                        <h3 className="font-semibold text-slate-900">
                            Expense records
                        </h3>
                    </div>

                    {report.expenses.length === 0 ? (
                        <EmptyState message="No expense records found for this period." />
                    ) : (
                        <ReportRecords
                            title="Expense records"
                            rows={report.expenses}
                            rowKey={(expense) => expense.id}
                            columns={[
                                { label: "Date", render: (expense) => formatDate(expense.expenseDate) },
                                { label: "Category", wrap: true, render: (expense) => expense.category },
                                { label: "Amount", render: (expense) => formatRwf(expense.amount) },
                            ]}
                        />
                    )}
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <SectionTitle
                title="Profit report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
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

            <Card>
                <h3 className="font-semibold text-slate-900">
                    Margin analysis
                </h3>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                        <p className="text-sm text-slate-500">
                            Gross profit margin
                        </p>

                        <p className="mt-1 wrap-anywhere text-lg tabular-nums sm:text-2xl font-bold text-slate-900">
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

                        <p className="mt-1 wrap-anywhere text-lg tabular-nums sm:text-2xl font-bold text-slate-900">
                            {report.netProfitMargin.toFixed(
                                2
                            )}
                            %
                        </p>
                    </div>
                </div>
            </Card>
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <SectionTitle
                title="Stock report"
                description="Current inventory position."
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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

            <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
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

            <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-3 sm:p-5">
                    <h3 className="font-semibold text-slate-900">
                        Current inventory
                    </h3>
                </div>

                {report.products.length === 0 ? (
                    <EmptyState message="No inventory records found." />
                ) : (
                    <ReportRecords
                        wide
                        title="Current inventory"
                        rows={report.products}
                        rowKey={(product) => product.productId}
                        columns={[
                            { label: "Product", wrap: true, render: (product) => product.productName },
                            { label: "SKU", wrap: true, render: (product) => product.sku },
                            { label: "Stock", render: (product) => product.currentStock },
                            { label: "Buying Price", render: (product) => formatRwf(product.buyingPrice) },
                            { label: "Selling Price", render: (product) => formatRwf(product.sellingPrice) },
                            { label: "Stock Value", render: (product) => formatRwf(product.stockValue) },
                            {
                                label: "Status",
                                render: ({ status }) => (
                                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                                        status === "IN_STOCK"
                                            ? "bg-emerald-100 text-emerald-700"
                                            : status === "LOW_STOCK"
                                              ? "bg-amber-100 text-amber-700"
                                              : "bg-red-100 text-red-700"
                                    }`}>
                                        {status.replace("_", " ")}
                                    </span>
                                ),
                            },
                        ]}
                    />
                )}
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <SectionTitle
                title="Debt report"
                description="Customer credit and business loans."
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-6">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-3 sm:p-5">
                        <h3 className="font-semibold text-slate-900">
                            Customer debts
                        </h3>
                    </div>

                    {report.customers.length ===
                    0 ? (
                        <EmptyState message="No customers found." />
                    ) : (
                        <ReportRecords
                            title="Customer debts"
                            rows={report.customers}
                            rowKey={(customer) => customer.customerId}
                            columns={[
                                {
                                    label: "Customer",
                                    wrap: true,
                                    render: (customer) => (
                                        <>
                                            {customer.customerName}
                                            {customer.phone && (
                                                <span className="block text-xs font-normal text-slate-500">
                                                    {customer.phone}
                                                </span>
                                            )}
                                        </>
                                    ),
                                },
                                { label: "Credit", render: (customer) => formatRwf(customer.totalCreditSales) },
                                { label: "Paid", render: (customer) => formatRwf(customer.totalPayments) },
                                {
                                    label: "Outstanding",
                                    render: (customer) => (
                                        <span className="font-medium text-red-600">
                                            {formatRwf(customer.outstandingBalance)}
                                        </span>
                                    ),
                                },
                            ]}
                        />
                    )}
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-3 sm:p-5">
                        <h3 className="font-semibold text-slate-900">
                            Business loans
                        </h3>
                    </div>

                    {report.loans.length === 0 ? (
                        <EmptyState message="No loans found." />
                    ) : (
                        <ReportRecords
                            title="Business loans"
                            rows={report.loans}
                            rowKey={(loan) => loan.loanId}
                            columns={[
                                { label: "Lender", wrap: true, render: (loan) => loan.lender },
                                { label: "Borrowed", render: (loan) => formatRwf(loan.originalAmount) },
                                { label: "Paid", render: (loan) => formatRwf(loan.totalPaid) },
                                { label: "Remaining", render: (loan) => formatRwf(loan.remainingBalance) },
                                {
                                    label: "Status",
                                    render: ({ status }) => (
                                        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                                            status === "PAID"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}>
                                            {status}
                                        </span>
                                    ),
                                },
                            ]}
                        />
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
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <SectionTitle
                title="Stock movement report"
                description={`${report.period.startDate} to ${report.period.endDate}`}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-5">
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

            <div className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-3 sm:p-5">
                    <h3 className="font-semibold text-slate-900">
                        Movement by product
                    </h3>
                </div>

                {report.products.length === 0 ? (
                    <EmptyState message="No stock movements found for this period." />
                ) : (
                    <div
                        role="region"
                        aria-label="Movement by product"
                        tabIndex={0}
                        className="min-w-0 overflow-x-auto"
                    >
                        <table className="w-full min-w-195 text-left tabular-nums text-sm [&_td:not(:first-child)]:whitespace-nowrap">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="sticky left-0 w-28 bg-slate-50 px-3 sm:w-44 sm:px-5 py-3">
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
                                            <td className="sticky left-0 w-28 wrap-anywhere bg-white px-3 sm:w-44 sm:px-5 py-4">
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
                )}
            </div>
        </div>
    );
}

export default ReportsPage;
