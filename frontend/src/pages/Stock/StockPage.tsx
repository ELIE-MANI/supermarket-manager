import { useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    Package,
    Search,
    ShoppingCart,
    Wallet,
    SlidersHorizontal,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
    getStock,
    type StockItem,
} from "../../api/stock.api";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import { formatRwf } from "../../utils/format";
import AdjustStockModal from "../../components/stock/AdjustStockModal";
import StockHistoryModal from "../../components/stock/StockHistoryModal";
import {
    MobileRecord,
    RecordField,
} from "../../components/ui/MobileRecord";


type StockFilter =
    | "ALL"
    | "IN_STOCK"
    | "LOW_STOCK"
    | "OUT_OF_STOCK";

    type StockSort =
    | "DEFAULT"
    | "OUT_OF_STOCK_FIRST"
    | "LOWEST_STOCK_FIRST"
    | "HIGHEST_STOCK_FIRST";

function StockPage() {
    const [stock, setStock] = useState<StockItem[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<StockFilter>("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [adjustStockOpen, setAdjustStockOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<StockItem | null>(null);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [historyProduct, setHistoryProduct] =
        useState<StockItem | null>(null);
        const [sort, setSort] = useState<StockSort>("DEFAULT");

        const navigate = useNavigate();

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

    const result = stock.filter((item) => {
        const matchesSearch =
            !query ||
            item.productName.toLowerCase().includes(query) ||
            item.sku.toLowerCase().includes(query);

        const matchesFilter =
            filter === "ALL" || item.status === filter;

        return matchesSearch && matchesFilter;
    });

    switch (sort) {
        case "OUT_OF_STOCK_FIRST":
            return result.sort((a, b) => {
                const statusOrder = {
                    OUT_OF_STOCK: 0,
                    LOW_STOCK: 1,
                    IN_STOCK: 2,
                };

                return (
                    statusOrder[a.status] - statusOrder[b.status] ||
                    a.currentStock - b.currentStock
                );
            });

        case "LOWEST_STOCK_FIRST":
            return result.sort(
                (a, b) => a.currentStock - b.currentStock
            );

        case "HIGHEST_STOCK_FIRST":
            return result.sort(
                (a, b) => b.currentStock - a.currentStock
            );

        default:
            return result;
    }
}, [stock, search, filter, sort]);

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
    function getSuggestedReorderQuantity(item: StockItem): number {
    return Math.max(0, item.minimumStock - item.currentStock);
}
    const restockSummary = useMemo(() => {
        const productsToRestock = stock.filter(
            (item) => getSuggestedReorderQuantity(item) > 0
        );

        const totalReorderUnits = productsToRestock.reduce(
            (total, item) =>
                total + getSuggestedReorderQuantity(item),
            0
        );

        const estimatedCost = productsToRestock.reduce(
            (total, item) =>
                total +
                getSuggestedReorderQuantity(item) * item.buyingPrice,
            0
        );

        return {
            productsToRestock: productsToRestock.length,
            totalReorderUnits,
            estimatedCost,
        };
    }, [stock]);

    function handleAdjustStock(product: StockItem) {
    setSelectedProduct(product);
    setAdjustStockOpen(true);
}

function handleRestock(product: StockItem) {
    const quantity = getSuggestedReorderQuantity(product);

    if (quantity <= 0) {
        return;
    }

    navigate(
        `/purchases?productId=${encodeURIComponent(product.productId)}&quantity=${quantity}`
    );
}

function handleViewHistory(product: StockItem) {
    setHistoryProduct(product);
    setHistoryOpen(true);
}

    return (
          <div className="min-w-0 space-y-4 sm:space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                        Stock
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor inventory levels and stock value.
                    </p>
                </div>
            </div>

            {/* Summary */}
            <div className="grid min-w-0 grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-5">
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
            {/* Restock Summary */}
            <div>
            <div className="mb-3">
                <h2 className="text-lg font-semibold text-gray-900">
                    Restock Summary
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Estimate the products, quantities, and budget needed
                    to replenish your inventory.
                </p>
            </div>

           <div className="grid min-w-0 grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                <StatCard
                    title="Products to Restock"
                    value={String(restockSummary.productsToRestock)}
                    icon={AlertTriangle}
                />

                <StatCard
                    title="Suggested Reorder Units"
                    value={String(restockSummary.totalReorderUnits)}
                    icon={ShoppingCart}
                />

                <StatCard
                    title="Estimated Purchasing Cost"
                    value={formatRwf(restockSummary.estimatedCost)}
                    icon={Wallet}
                />
            </div>
            </div>

            {/* Inventory */}
            <Card>
              <div className="flex min-w-0 flex-col gap-4 border-b border-gray-200 pb-4 2xl:flex-row 2xl:items-center 2xl:justify-between">
    <div className="min-w-0">
        <h2 className="text-lg font-semibold text-gray-900">
            Inventory
        </h2>

        <p className="mt-1 text-sm text-gray-500">
            Current stock levels for all active products.
        </p>
    </div>

    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 2xl:flex 2xl:items-center">

        {/* Search */}
        <div className="relative min-w-0 sm:col-span-2">
            <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
                type="search"
                value={search}
                onChange={(event) =>
                    setSearch(event.target.value)
                }
                placeholder="Search products..."
                aria-label="Search stock products"
                className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-base outline-none focus:border-gray-500 sm:text-sm 2xl:w-64"
            />
        </div>

        {/* Stock Status */}
        <div className="relative min-w-0">
            <SlidersHorizontal
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
                value={filter}
                onChange={(event) =>
                    setFilter(event.target.value as StockFilter)
                }
                aria-label="Filter stock status"
                className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-base outline-none focus:border-gray-500 sm:text-sm"
            >
                <option value="ALL">All Stock</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">
                    Out of Stock
                </option>
            </select>
        </div>

        {/* Sort Inventory */}
        <div className="min-w-0">
            <select
                value={sort}
                onChange={(event) =>
                    setSort(event.target.value as StockSort)
                }
                aria-label="Sort inventory"
                className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
            >
                <option value="DEFAULT">
                    Default order
                </option>

                <option value="OUT_OF_STOCK_FIRST">
                    Out of stock first
                </option>

                <option value="LOWEST_STOCK_FIRST">
                    Lowest stock first
                </option>

                <option value="HIGHEST_STOCK_FIRST">
                    Highest stock first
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
    <>

        {/* Mobile and tablet inventory */}
        <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">

            {filteredStock.length === 0 ? (
                <div className="col-span-full py-10 text-center">
                    <Package
                        size={32}
                        className="mx-auto text-gray-400"
                    />

                    <p className="mt-3 text-sm text-gray-500">
                        No stock items found.
                    </p>
                </div>
            ) : (
                filteredStock.map((item) => {
                    const reorderQuantity =
                        getSuggestedReorderQuantity(item);

                    return (
                        <MobileRecord key={item.productId}>

                            {/* Product information */}
                            <div className="flex flex-wrap items-start justify-between gap-2">

                                <div className="min-w-0 flex-1">
                                    <p className="wrap-anywhere font-semibold text-gray-900">
                                        {item.productName}
                                    </p>

                                    <p className="mt-1 wrap-anywhere text-xs text-gray-500">
                                        SKU: {item.sku}
                                    </p>
                                </div>

                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                                        item.status
                                    )}`}
                                >
                                    {getStatusLabel(item.status)}
                                </span>

                            </div>

                            {/* Inventory information */}
                            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">

                                <RecordField
                                    label="Current Stock"
                                    value={`${item.currentStock} units`}
                                />

                                <RecordField
                                    label="Minimum Stock"
                                    value={`${item.minimumStock} units`}
                                />

                                <RecordField
                                    label="Buying Price"
                                    value={formatRwf(item.buyingPrice)}
                                />

                                <RecordField
                                    label="Selling Price"
                                    value={formatRwf(item.sellingPrice)}
                                />

                                <RecordField
                                    label="Stock Value"
                                    value={formatRwf(item.stockValue)}
                                />

                                <RecordField
                                    label="Suggested Reorder"
                                    value={
                                        reorderQuantity > 0 ? (
                                            <span className="text-amber-700">
                                                {reorderQuantity} units
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">
                                                —
                                            </span>
                                        )
                                    }
                                />

                            </dl>

                            {/* Product actions */}
                            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">

                                {reorderQuantity > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRestock(item)}
                                        className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
                                    >
                                        <ShoppingCart size={16} />
                                        Restock
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => handleAdjustStock(item)}
                                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    aria-label={`Adjust stock for ${item.productName}`}
                                >
                                    Adjust
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleViewHistory(item)}
                                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    aria-label={`View stock history for ${item.productName}`}
                                >
                                    History
                                </button>

                            </div>

                        </MobileRecord>
                    );
                })
            )}

        </div>

        {/* Desktop inventory table */}
        <div className="mt-5 hidden min-w-0 overflow-x-auto xl:block">
            <table className="w-full min-w-225 text-left text-sm">
                <thead>
                <tr className="border-b border-gray-200 text-left align-middle">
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
                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Suggested Reorder
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Buying Price
                        </th>

                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Selling Price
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
                            <td className="whitespace-nowrap px-4 py-4 text-right text-sm">
                                {getSuggestedReorderQuantity(item) > 0 ? (
                                    <span className="font-semibold text-amber-700">
                                        {getSuggestedReorderQuantity(item)} units
                                    </span>
                                ) : (
                                    <span className="text-gray-400">—</span>
                                )}
                            </td>

                           {/* Buying price per unit */}
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                                {formatRwf(item.buyingPrice)}
                            </td>

                            {/* Selling price per unit */}
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                                {formatRwf(item.sellingPrice)}
                            </td>

                            {/* Total value of the current stock */}
                            <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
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

                    <div className="flex items-center gap-2">
                        {getSuggestedReorderQuantity(item) > 0 && (
                            <button
                                type="button"
                                onClick={() => handleRestock(item)}
                                className="inline-flex items-center gap-1 rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium text-white hover:bg-gray-800"
                            >
                                <ShoppingCart size={14} />
                                Restock
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => handleAdjustStock(item)}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Adjust
                        </button>

                        <button
                            type="button"
                            onClick={() => handleViewHistory(item)}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                            History
                        </button>
                    </div>
                            </td>
                        </tr>
                    ))}

                    {filteredStock.length === 0 && (
                        <tr>
                            <td
                                colSpan={10}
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
    </>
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
        <StockHistoryModal
        open={historyOpen}
        product={historyProduct}
        onClose={() => {
            setHistoryOpen(false);
            setHistoryProduct(null);
        }}
        />
        </div>
    );
}

export default StockPage;