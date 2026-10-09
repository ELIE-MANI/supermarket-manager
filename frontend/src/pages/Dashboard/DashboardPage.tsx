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
import StatCard from "../../components/ui/StatCard";

import { getDashboardSummary } from "../../api/dashboard.api";
import type { DashboardSummary } from "../../api/dashboard.api";
import Card from "../../components/ui/Card";
import { formatRwf } from "../../utils/format";

function DashboardPage() {
    const [dateRange, setDateRange] =
    useState<DateRange>({
        startDate: "2026-09-01",
        endDate: "2026-09-22",
    });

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
                <h1 className="text-2xl font-bold text-gray-900">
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
                <h1 className="text-2xl font-bold text-gray-900">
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
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Dashboard
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Overview of your supermarket business.
                </p>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-end">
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
            value={dateRange.startDate}
            onChange={(event) =>
                setDateRange((current) => ({
                    ...current,
                    startDate: event.target.value,
                }))
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
        />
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
            value={dateRange.endDate}
            onChange={(event) =>
                setDateRange((current) => ({
                    ...current,
                    endDate: event.target.value,
                }))
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
        />
    </div>
</div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    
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

        <Card className="xl:col-span-2">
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

    <div className="mt-5 overflow-x-auto">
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
</div> 

            <div className="grid gap-4 md:grid-cols-2">
    <Card>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">
                    Cash Position
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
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

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
            <div>
                <p className="text-xs text-gray-500">
                    Money In
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                    {formatRwf(
                        summary.cash.totalIn
                    )}
                </p>
            </div>

            <div>
                <p className="text-xs text-gray-500">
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
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">
                    MTN MoMo Position
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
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

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
            <div>
                <p className="text-xs text-gray-500">
                    Money In
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                    {formatRwf(
                        summary.mtnMomo.totalIn
                    )}
                </p>
            </div>

            <div>
                <p className="text-xs text-gray-500">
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