import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";

import {
    getStockHistory,
    type StockHistory,
    type StockItem,
} from "../../api/stock.api";

interface StockHistoryModalProps {
    open: boolean;
    product: StockItem | null;
    onClose: () => void;
}

function StockHistoryModal({
    open,
    product,
    onClose,
}: StockHistoryModalProps) {
    const [history, setHistory] =
        useState<StockHistory | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !product) {
            return;
        }

        const productId = product.productId;

        async function loadHistory() {
            try {
                setLoading(true);
                setError("");

                const data = await getStockHistory(productId);

                setHistory(data);
            } catch (error) {
                console.error(error);
                setError("Failed to load stock history.");
            } finally {
                setLoading(false);
            }
        }

        loadHistory();
    }, [open, product]);

    if (!open || !product) {
        return null;
    }

    function getMovementLabel(type: string) {
        switch (type) {
            case "PURCHASE":
                return "Purchase";

            case "SALE":
                return "Sale";

            case "ADJUSTMENT_IN":
                return "Adjustment In";

            case "ADJUSTMENT_OUT":
                return "Adjustment Out";

            default:
                return type;
        }
    }

    function isIncoming(type: string) {
        return (
            type === "PURCHASE" ||
            type === "ADJUSTMENT_IN"
        );
    }

    function formatDate(date: string) {
        return new Intl.DateTimeFormat("en-RW", {
            dateStyle: "medium",
            timeStyle: "short",
        }).format(new Date(date));
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Stock History
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {product.productName} · {product.sku}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Current stock */}
                <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
                    <div className="flex flex-wrap gap-8">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                Current Stock
                            </p>

                            <p className="mt-1 text-xl font-bold text-gray-900">
                                {product.currentStock} units
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                Minimum Stock
                            </p>

                            <p className="mt-1 text-xl font-bold text-gray-900">
                                {product.minimumStock} units
                            </p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
                    {loading && (
                        <div className="flex min-h-62.5 items-center justify-center">
                            <p className="text-sm text-gray-500">
                                Loading stock history...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {!loading &&
                        !error &&
                        history &&
                        history.movements.length === 0 && (
                            <div className="flex min-h-62.5 items-center justify-center">
                                <p className="text-sm text-gray-500">
                                    No stock movements found.
                                </p>
                            </div>
                        )}

                    {!loading &&
                        !error &&
                        history &&
                        history.movements.length > 0 && (
                            <div className="overflow-x-auto">
                                <table className="min-w-175 w-full">
                                    <thead>
                                        <tr className="border-b border-gray-200 text-left">
                                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Date
                                            </th>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Type
                                            </th>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Quantity
                                            </th>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Notes
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {history.movements.map(
                                            (movement) => {
                                                const incoming =
                                                    isIncoming(
                                                        movement.type
                                                    );

                                                return (
                                                    <tr
                                                        key={
                                                            movement.id
                                                        }
                                                        className="border-b border-gray-100 last:border-0"
                                                    >
                                                        <td className="px-4 py-4 text-sm text-gray-600">
                                                            {formatDate(
                                                                movement.createdAt
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                                                                        incoming
                                                                            ? "bg-green-100 text-green-600"
                                                                            : "bg-red-100 text-red-600"
                                                                    }`}
                                                                >
                                                                    {incoming ? (
                                                                        <ArrowUp
                                                                            size={
                                                                                15
                                                                            }
                                                                        />
                                                                    ) : (
                                                                        <ArrowDown
                                                                            size={
                                                                                15
                                                                            }
                                                                        />
                                                                    )}
                                                                </span>

                                                                <span className="text-sm font-medium text-gray-900">
                                                                    {getMovementLabel(
                                                                        movement.type
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <span
                                                                className={`text-sm font-semibold ${
                                                                    incoming
                                                                        ? "text-green-600"
                                                                        : "text-red-600"
                                                                }`}
                                                            >
                                                                {incoming
                                                                    ? "+"
                                                                    : ""}
                                                                {
                                                                    movement.quantity
                                                                }
                                                            </span>
                                                        </td>

                                                        <td className="px-4 py-4 text-sm text-gray-600">
                                                            {movement.notes ||
                                                                "—"}
                                                        </td>
                                                    </tr>
                                                );
                                            }
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-gray-200 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default StockHistoryModal;