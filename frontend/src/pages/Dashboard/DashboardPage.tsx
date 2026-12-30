import { useEffect, useState } from "react";
import type { DateRange } from "../../types/date-range";
import {
    ArrowDownRight,
    ArrowUpRight,
    CreditCard,
    Package,
    ShoppingCart,
    TrendingUp,
    Smartphone,
    Wallet,
     AlertTriangle,
} from "lucide-react";
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    MobileRecord,
    RecordField,
} from "../../components/ui/MobileRecord";

import StatCard from "../../components/ui/StatCard";

import { getDashboardSummary } from "../../api/dashboard.api";
import type { DashboardSummary } from "../../api/dashboard.api";
import Card from "../../components/ui/Card";
import { formatRwf } from "../../utils/format";

 
type QuickDateFilter = "today" | "thisWeek" | "thisMonth" | "custom";

function formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDateRangeForFilter(filter: Exclude<QuickDateFilter, "custom">): DateRange {
    const today = new Date();
    const startDate = new Date(today);
    const endDate = new Date(today);

    if (filter === "thisWeek") {
        // Monday is the first day of the week.
        const daysSinceMonday = (today.getDay() + 6) % 7;
        startDate.setDate(today.getDate() - daysSinceMonday);
    }

    if (filter === "thisMonth") {
        startDate.setDate(1);
    }

    return {
        startDate: formatDateForInput(startDate),
        endDate: formatDateForInput(endDate),
    };
}

function DashboardPage() {
  
const [selectedQuickFilter, setSelectedQuickFilter] =
    useState<QuickDateFilter>("thisMonth");

const [dateRange, setDateRange] = useState<DateRange>(
    () => getDateRangeForFilter("thisMonth")
);
    
function applyQuickFilter(
    filter: Exclude<QuickDateFilter, "custom">
) {
    setSelectedQuickFilter(filter);
    setDateRange(getDateRangeForFilter(filter));
}

    const [summary, setSummary] =
        useState<DashboardSummary | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

 useEffect(() => {
    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const data =
                await getDashboardSummary(
                    dateRange.startDate,
                    dateRange.endDate
                );

            setSummary(data);
        } catch (error) {
            console.error(error);

            setError(
                "Failed to load dashboard data."
            );
        } finally {
            setLoading(false);
        }
    }

    loadDashboard();
}, [dateRange]);

    if (loading) {
        return (
            <div>
                <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                    Dashboard
                </h1>

                <p className="mt-4 text-sm text-gray-500">
                    Loading dashboard...
                </p>
            </div>
        );
    }

    if (error || !summary) {
        return (
            <div>
                <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                    Dashboard
                </h1>

                <p className="mt-4 text-sm text-red-600">
                    {error ||
                        "Dashboard data is unavailable."}
                </p>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <div>
                <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                    Dashboard
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Overview of your supermarket business.
                </p>
            </div>


<div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
    <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        {/* Quick date filters */}
        <div>
            <p className="mb-2 text-sm font-medium text-gray-700">
                Quick range
            </p>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {(
                    [
                        { label: "Today", value: "today" },
                        { label: "This Week", value: "thisWeek" },
                        { label: "This Month", value: "thisMonth" },
                    ] as const
                ).map((filter) => (
                    <button
                        key={filter.value}
                        type="button"
                        onClick={() => applyQuickFilter(filter.value)}
                        className={`min-h-11 rounded-lg border px-2 py-2 text-xs font-medium transition sm:px-3 sm:text-sm ${
                            selectedQuickFilter === filter.value
                                ? "border-gray-900 bg-gray-900 text-white"
                                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                        {filter.label}
                    </button>
                ))}

                <button
                    type="button"
                    onClick={() => setSelectedQuickFilter("custom")}
                    className={`min-h-11 rounded-lg border px-2 py-2 text-xs font-medium transition sm:px-3 sm:text-sm ${
                        selectedQuickFilter === "custom"
                            ? "border-gray-900 bg-gray-900 text-white"
                            : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                >
                    Custom Range
                </button>
            </div>
        </div>

        {/* Custom date inputs */}
        <div className="grid min-w-0 grid-cols-1 gap-3 min-[400px]:grid-cols-2">
            <div>
                <label
                    htmlFor="startDate"
                    className="mb-1 block text-sm font-medium text-gray-700"
                >
                    From
                </label>

                <input
                    id="startDate"
                    type="date"
                    max={dateRange.endDate}
                    value={dateRange.startDate}
                    onChange={(event) => {
                        setSelectedQuickFilter("custom");
                        setDateRange((current) => ({
                            ...current,
                            startDate: event.target.value,
                        }));
                    }}
                        className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"                />
            </div>

            <div>
                <label
                    htmlFor="endDate"
                    className="mb-1 block text-sm font-medium text-gray-700"
                >
                    To
                </label>

                <input
                    id="endDate"
                    type="date"
                    min={dateRange.startDate}
                    value={dateRange.endDate}
                    onChange={(event) => {
                        setSelectedQuickFilter("custom");
                        setDateRange((current) => ({
                            ...current,
                            endDate: event.target.value,
                        }));
                    }}
                        className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"                />
            </div>
        </div>
    </div>
</div>

        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
    <StatCard
        title="Revenue"
        value={formatRwf(summary.sales.revenue)}
        icon={ShoppingCart}
        description={`${summary.sales.numberOfSales} sales`}
    />

    <StatCard
        title="Gross Profit"
        value={formatRwf(summary.sales.grossProfit)}
        icon={TrendingUp}
    />

    <StatCard
        title="Expenses"
        value={formatRwf(summary.expenses.total)}
        icon={ArrowDownRight}
    />

    <StatCard
        title="Net Profit"
        value={formatRwf(summary.netProfit)}
        icon={ArrowUpRight}
    />

    
</div>
<Card>
    <div>
        <h2 className="text-lg font-semibold text-gray-900">
            Sales and Profit Performance
        </h2>

        <p className="mt-1 text-sm text-gray-500">
            Daily revenue, cost of goods sold, and gross profit
            for the selected period.
        </p>
    </div>

    <div className="mt-4 h-64 w-full min-w-0 sm:mt-6 sm:h-80">
        {summary.dailyPerformance.length === 0 ? (
            <p className="flex h-full items-center justify-center text-sm text-gray-500">
                No sales found for this period.
            </p>
        ) : (
            <ResponsiveContainer
                    width="100%"
                    height="100%"
                    minWidth={0}
                    debounce={100}
                >
                <LineChart
                    data={summary.dailyPerformance}
                  margin={{
                top: 10,
                right: 12,
                left: 0,
                bottom: 5,
                }}
                >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    tickMargin={8}
                    minTickGap={24}
                    interval="preserveStartEnd"
                    tickFormatter={(date: string) => {
                        const parsedDate = new Date(date);

                        if (Number.isNaN(parsedDate.getTime())) {
                            return date;
                        }

                        return parsedDate.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            timeZone: "UTC",
                        });
                    }}
                />

                    <YAxis
                    width={48}
                    tick={{ fontSize: 11 }}
                    tickMargin={4}
                        tickFormatter={(value: number) =>
                            new Intl.NumberFormat("en-US", {
                                notation: "compact",
                                maximumFractionDigits: 1,
                            }).format(value)
                        }
                    />

                    <Tooltip
                    contentStyle={{
                        fontSize: 12,
                        borderRadius: 8,
                        maxWidth: "220px",
                        whiteSpace: "normal",
                    }}
                        formatter={(value) =>
                            formatRwf(Number(value))
                        }
                        labelFormatter={(label) =>
                            String(label)
                        }
                    />

                    <Legend
                    iconSize={10}
                    wrapperStyle={{
                        fontSize: 11,
                        paddingTop: 12,
                    }}
                />

                    <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={false}
                    />

                    <Line
                        type="monotone"
                        dataKey="costOfGoodsSold"
                        name="Cost of Goods Sold"
                        stroke="#ea580c"
                        strokeWidth={2}
                        dot={false}
                    />

                    <Line
                        type="monotone"
                        dataKey="grossProfit"
                        name="Gross Profit"
                        stroke="#16a34a"
                        strokeWidth={2}
                        dot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        )}
    </div>
</Card>


<Card>
    <div>
        <h2 className="text-lg font-semibold text-gray-900">
            Top-Selling Products
        </h2>
        <p className="mt-1 text-sm text-gray-500">
            Your five best-selling products for the selected period.
        </p>
    </div>
<div className="mt-4 space-y-3 md:hidden">
    {summary.topSellingProducts.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
            No products sold during this period.
        </p>
    ) : (
        summary.topSellingProducts.map(
            (product, index) => (
                <MobileRecord key={product.productId}>

                    <div className="flex items-start gap-3">

                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-semibold text-gray-600">
                            {index + 1}
                        </span>

                        <h3 className="min-w-0 wrap-anywhere pt-1 text-sm font-semibold text-gray-900">
                            {product.productName}
                        </h3>

                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">

                        <RecordField
                            label="Units Sold"
                            value={product.quantitySold}
                        />

                        <RecordField
                            label="Revenue"
                            value={formatRwf(product.revenue)}
                        />

                        <RecordField
                            label="Cost"
                            value={formatRwf(
                                product.costOfGoodsSold
                            )}
                        />

                        <RecordField
                            label="Gross Profit"
                            value={formatRwf(
                                product.grossProfit
                            )}
                        />

                    </dl>

                </MobileRecord>
            )
        )
    )}
</div>

    <div className="mt-6 hidden min-w-0 overflow-x-auto md:block">
        {summary.topSellingProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
                No products sold during this period.
            </p>
        ) : (
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                            #
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                            Product
                        </th>
                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Units Sold
                        </th>
                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Revenue
                        </th>
                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Cost
                        </th>
                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Gross Profit
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                    {summary.topSellingProducts.map((product, index) => (
                        <tr key={product.productId}>
                            <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                                {index + 1}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                                {product.productName}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                                {product.quantitySold}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                                {formatRwf(product.revenue)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                                {formatRwf(product.costOfGoodsSold)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-gray-900">
                                {formatRwf(product.grossProfit)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
</Card>

<div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
    
       <StatCard
    title="Credit Outstanding"
    value={formatRwf(
        summary.credit.outstandingBalance
    )}
    icon={CreditCard}
    description={`${formatRwf(
        summary.credit.periodCreditSales
    )} credit sales · ${formatRwf(
        summary.credit.periodCustomerPayments
    )} payments in period`}
/>


    <StatCard
        title="Stock Value"
        value={formatRwf(
            summary.stock.stockValue
        )}
        icon={Package}
        description={`${summary.stock.totalStockUnits} units in stock`}
    />

    <StatCard
        title="Low Stock"
        value={String(
            summary.stock.lowStockProducts
        )}
        icon={AlertTriangle}
        description={`of ${summary.stock.totalProducts} products`}
    />

    <StatCard
    title="Out of Stock"
    value={String(
        summary.stock.outOfStockProducts
    )}
    icon={Package}
    description="Products with no available stock"
     />
     </div> 

     
{/* Low Stock Alerts */}
<Card>
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h2 className="text-lg font-semibold text-gray-900">
                Stock Alerts
            </h2>

            <p className="mt-1 text-sm text-gray-500">
                Products that need restocking.
            </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
            <AlertTriangle size={16} />
            {summary.stockAlerts.length} alerts
        </span>
    </div>
<div className="mt-4 space-y-3 md:hidden">

    {summary.stockAlerts.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
            All active products have sufficient stock.
        </p>
    ) : (
        summary.stockAlerts.map((alert) => (

            <MobileRecord key={alert.productId}>

                <div className="flex flex-wrap items-start justify-between gap-2">

                    <div className="min-w-0 flex-1">

                        <h3 className="wrap-anywhere text-sm font-semibold text-gray-900">
                            {alert.productName}
                        </h3>

                        <p className="mt-1 wrap-anywhere text-xs text-gray-500">
                            SKU: {alert.sku}
                        </p>

                    </div>

                    <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                            alert.status === "OUT_OF_STOCK"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-800"
                        }`}
                    >
                        {alert.status === "OUT_OF_STOCK"
                            ? "Out of Stock"
                            : "Low Stock"}
                    </span>

                </div>

                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">

                    <RecordField
                        label="Current Stock"
                        value={alert.currentStock}
                    />

                    <RecordField
                        label="Minimum Stock"
                        value={alert.minimumStock}
                    />

                    <RecordField
                        label="Suggested Reorder"
                        value={alert.suggestedReorderQuantity}
                        className="col-span-2"
                    />

                </dl>

            </MobileRecord>
        ))
    )}

</div>
    <div className="mt-5 hidden min-w-0 overflow-x-auto md:block">
        {summary.stockAlerts.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
                All active products have sufficient stock.
            </p>
        ) : (
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                            Product
                        </th>

                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                            SKU
                        </th>

                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Current Stock
                        </th>

                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Minimum Stock
                        </th>

                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                            Status
                        </th>

                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                            Suggested Reorder
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                    {summary.stockAlerts.map((alert) => (
                        <tr key={alert.productId}>
                            <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                                {alert.productName}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                                {alert.sku}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-gray-900">
                                {alert.currentStock}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                                {alert.minimumStock}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3">
                                <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                        alert.status === "OUT_OF_STOCK"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-amber-100 text-amber-800"
                                    }`}
                                >
                                    {alert.status === "OUT_OF_STOCK"
                                        ? "Out of Stock"
                                        : "Low Stock"}
                                </span>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-900">
                                {alert.suggestedReorderQuantity}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
</Card>

        <Card >
        <div className="flex items-center justify-between">
        <div>
            <h2 className="text-lg font-semibold text-gray-900">
                Recent Sales
            </h2>

            <p className="mt-1 text-sm text-gray-500">
                Latest sales within the selected period.
            </p>
        </div>
    </div>
<div className="mt-4 space-y-2 md:hidden">

    {summary.recentSales.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
            No sales found for this period.
        </p>
    ) : (
        summary.recentSales.map((sale) => (

            <MobileRecord key={sale.id}>

                <div className="flex flex-wrap items-center justify-between gap-2">

                    <p className="text-xs text-gray-500">
                        {new Date(
                            sale.saleDate
                        ).toLocaleDateString("en-RW")}
                    </p>

                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                        {sale.paymentMethod}
                    </span>

                </div>

                <dl className="mt-3 border-t border-gray-100 pt-3">

                    <RecordField
                        label="Sale Amount"
                        value={formatRwf(sale.totalAmount)}
                    />

                </dl>

            </MobileRecord>
        ))
    )}

</div>
    <div className="mt-5 hidden min-w-0 overflow-x-auto md:block">
        {summary.recentSales.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
                No sales found for this period.
            </p>
        ) : (
            <table className="w-full min-w-150 text-left text-sm">
                <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                        <th className="px-3 py-3 font-medium">
                            Date
                        </th>

                        <th className="px-3 py-3 font-medium">
                            Payment
                        </th>

                        <th className="px-3 py-3 text-right font-medium">
                            Amount
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {summary.recentSales.map(
                        (sale) => (
                            <tr
                                key={sale.id}
                                className="border-b border-gray-100 last:border-0"
                            >
                                <td className="px-3 py-3 text-gray-700">
                                    {new Date(
                                        sale.saleDate
                                    ).toLocaleDateString(
                                        "en-RW"
                                    )}
                                </td>

                                <td className="px-3 py-3">
                                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                                        {sale.paymentMethod}
                                    </span>
                                </td>

                                <td className="px-3 py-3 text-right font-medium text-gray-900">
                                    {formatRwf(
                                        sale.totalAmount
                                    )}
                                </td>
                            </tr>
                        )
                    )}
                </tbody>
            </table>
        )}
    </div>
</Card>


            <div className="grid gap-4 md:grid-cols-2">
    <Card>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">
                    Cash Position
                </p>

                <p className="mt-2 wrap-anywhere text-xl font-bold tabular-nums text-gray-900 sm:text-2xl">
                    {formatRwf(
                        summary.cash.netMovement
                    )}
                </p>
            </div>

            <div className="rounded-lg bg-gray-100 p-3">
                <Wallet
                    size={22}
                    className="text-gray-600"
                />
            </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 sm:mt-5 sm:gap-4 sm:pt-4">
            <div>
                <p className="shrink-0 rounded-lg bg-gray-100 p-2 sm:p-3">
                    Money In
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                    {formatRwf(
                        summary.cash.totalIn
                    )}
                </p>
            </div>

            <div>
                <p className="shrink-0 rounded-lg bg-gray-100 p-2 sm:p-3">
                    Money Out
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                    {formatRwf(
                        summary.cash.totalOut
                    )}
                </p>
            </div>
        </div>
    </Card>

    <Card>
        <div className="flex min-w-0 items-center justify-between gap-3">
    <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-500">
                    MTN MoMo Position
                </p>

                <p className="mt-2 wrap-anywhere text-xl font-bold tabular-nums text-gray-900 sm:text-2xl">
                    {formatRwf(
                        summary.mtnMomo.netMovement
                    )}
                </p>
            </div>

            <div className="rounded-lg bg-gray-100 p-3">
                <Smartphone
                    size={22}
                    className="text-gray-600"
                />
            </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 sm:mt-5 sm:gap-4 sm:pt-4">
            <div>
                <p className="mt-1 wrap-anywhere text-sm font-semibold tabular-nums text-gray-900 sm:text-base">
                    Money In
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                    {formatRwf(
                        summary.mtnMomo.totalIn
                    )}
                </p>
            </div>

            <div>
                <p className="mt-1 wrap-anywhere text-sm font-semibold tabular-nums text-gray-900 sm:text-base">
                    Money Out
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                    {formatRwf(
                        summary.mtnMomo.totalOut
                    )}
                </p>
            </div>
        </div>
    </Card>
</div>
        </div>
    );
}

export default DashboardPage;