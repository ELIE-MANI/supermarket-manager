import { useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    Package,
    Search,
    SlidersHorizontal,
} from "lucide-react";

import {
    getStock,
    type StockItem,
} from "../../api/stock.api";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import { formatRwf } from "../../utils/format";
import AdjustStockModal from "../../components/stock/AdjustStockModal";

type StockFilter =
    | "ALL"
    | "IN_STOCK"
    | "LOW_STOCK"
    | "OUT_OF_STOCK";

function StockPage() {
    const [stock, setStock] = useState<StockItem[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<StockFilter>("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [adjustStockOpen, setAdjustStockOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<StockItem | null>(null);

    async function loadStock() {
        try {
            setLoading(true);
            setError("");

            const data = await getStock();
            setStock(data);
        } catch (error) {
            console.error(error);
            setError("Failed to load stock.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadStock();
    }, []);

    const summary = useMemo(() => {
        const totalUnits = stock.reduce(
            (total, item) => total + item.currentStock,
            0
        );

        const totalStockValue = stock.reduce(
            (total, item) => total + item.stockValue,
            0
        );

        const lowStock = stock.filter(
            (item) => item.status === "LOW_STOCK"
        ).length;

        const outOfStock = stock.filter(
            (item) => item.status === "OUT_OF_STOCK"
        ).length;

        return {
            totalProducts: stock.length,
            totalUnits,
            totalStockValue,
            lowStock,
            outOfStock,
        };
    }, [stock]);

    const filteredStock = useMemo(() => {
        const query = search.trim().toLowerCase();

        return stock.filter((item) => {
            const matchesSearch =
                !query ||
                item.productName.toLowerCase().includes(query) ||
                item.sku.toLowerCase().includes(query);

            const matchesFilter =
                filter === "ALL" || item.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [stock, search, filter]);

    function getStatusClasses(status: StockItem["status"]) {
        switch (status) {
            case "IN_STOCK":
                return "bg-green-100 text-green-700";

            case "LOW_STOCK":
                return "bg-yellow-100 text-yellow-700";

            case "OUT_OF_STOCK":
                return "bg-red-100 text-red-700";
        }
    }

    function getStatusLabel(status: StockItem["status"]) {
        switch (status) {
            case "IN_STOCK":
                return "In Stock";

            case "LOW_STOCK":
                return "Low Stock";

            case "OUT_OF_STOCK":
                return "Out of Stock";
        }
    }
    function handleAdjustStock(product: StockItem) {
    setSelectedProduct(product);
    setAdjustStockOpen(true);
}

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Stock
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor inventory levels and stock value.
                    </p>
                </div>
            </div>

            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard
                    title="Total Products"
                    value={String(summary.totalProducts)}
                    icon={Package}
                />

                <StatCard
                    title="Total Units"
                    value={String(summary.totalUnits)}
                    icon={Package}
                />

                <StatCard
                    title="Stock Value"
                    value={formatRwf(summary.totalStockValue)}
                    icon={Package}
                />

                <StatCard
                    title="Low Stock"
                    value={String(summary.lowStock)}
                    icon={AlertTriangle}
                />

                <StatCard
                    title="Out of Stock"
                    value={String(summary.outOfStock)}
                    icon={AlertTriangle}
                />
            </div>

            {/* Inventory */}
            <Card>
                <div className="flex flex-col gap-4 border-b border-gray-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Inventory
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Current stock levels for all active products.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search products..."
                                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-gray-500 sm:w-64"
                            />
                        </div>

                        <div className="relative">
                            <SlidersHorizontal
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <select
                                value={filter}
                                onChange={(event) =>
                                    setFilter(
                                        event.target.value as StockFilter
                                    )
                                }
                                className="appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-gray-500"
                            >
                                <option value="ALL">
                                    All Stock
                                </option>
                                <option value="IN_STOCK">
                                    In Stock
                                </option>
                                <option value="LOW_STOCK">
                                    Low Stock
                                </option>
                                <option value="OUT_OF_STOCK">
                                    Out of Stock
                                </option>
                            </select>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex min-h-75 items-center justify-center">
                        <p className="text-sm text-gray-500">
                            Loading stock...
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 overflow-x-auto">
                        <table className="min-w-225 w-full">
                            <thead>
                                <tr className="border-b border-gray-200 text-left">
                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Product
                                    </th>

                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        SKU
                                    </th>

                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Current Stock
                                    </th>

                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Minimum
                                    </th>

                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Stock Value
                                    </th>

                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredStock.map((item) => (
                                    <tr
                                        key={item.productId}
                                        className="border-b border-gray-100 last:border-0"
                                    >
                                        <td className="px-4 py-4">
                                            <p className="font-medium text-gray-900">
                                                {item.productName}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-gray-600">
                                            {item.sku}
                                        </td>

                                        <td className="px-4 py-4 text-sm font-medium text-gray-900">
                                            {item.currentStock}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-gray-600">
                                            {item.minimumStock}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-gray-700">
                                            {formatRwf(item.stockValue)}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                                                    item.status
                                                )}`}
                                            >
                                                {getStatusLabel(
                                                    item.status
                                                )}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4">
                                           <button
                                        type="button"
                                        onClick={() => handleAdjustStock(item)}
                                        className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                        Adjust Stock
                                        </button>
                                        </td>
                                    </tr>
                                ))}

                                {filteredStock.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-12 text-center"
                                        >
                                            <p className="text-sm text-gray-500">
                                                No stock items found.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            <AdjustStockModal
            open={adjustStockOpen}
            product={selectedProduct}
            onClose={() => {
                setAdjustStockOpen(false);
                setSelectedProduct(null);
            }}
            onAdjusted={loadStock}
        />
        </div>
    );
}

export default StockPage;