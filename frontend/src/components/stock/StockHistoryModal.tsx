import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

import ResponsiveModal from "../ui/ResponsiveModal";
import {
    MobileRecord,
    RecordField,
} from "../ui/MobileRecord";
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
    <ResponsiveModal
        open={open}
        title="Stock History"
        description={`${product.productName} · ${product.sku}`}
        onClose={onClose}
        size="lg"
    >

        {/* Scrollable content */}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">

            {/* Stock summary */}
            <div className="grid grid-cols-2 gap-3 border-b border-gray-200 bg-gray-50 px-4 py-4 sm:px-6">

                <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        Current Stock
                    </p>

                    <p className="mt-1 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl">
                        {product.currentStock} units
                    </p>
                </div>

                <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        Minimum Stock
                    </p>

                    <p className="mt-1 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl">
                        {product.minimumStock} units
                    </p>
                </div>

            </div>

            {/* Movement history */}
            <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5">

                {loading && (
                    <div className="flex min-h-48 items-center justify-center">
                        <p className="text-sm text-gray-500">
                            Loading stock history...
                        </p>
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="wrap-anywhere rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                {!loading &&
                    !error &&
                    history &&
                    history.movements.length === 0 && (
                        <div className="flex min-h-48 items-center justify-center">
                            <p className="text-sm text-gray-500">
                                No stock movements found.
                            </p>
                        </div>
                    )}

                {!loading &&
                    !error &&
                    history &&
                    history.movements.length > 0 && (
                        <>

                            {/* Mobile movement cards */}
                            <div className="space-y-3 md:hidden">

                                {history.movements.map((movement) => {
                                    const incoming =
                                        isIncoming(movement.type);

                                    return (
                                        <MobileRecord key={movement.id}>

                                            <div className="flex items-start gap-3">

                                                <span
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                                        incoming
                                                            ? "bg-green-100 text-green-600"
                                                            : "bg-red-100 text-red-600"
                                                    }`}
                                                >
                                                    {incoming ? (
                                                        <ArrowUp size={17} />
                                                    ) : (
                                                        <ArrowDown size={17} />
                                                    )}
                                                </span>

                                                <div className="min-w-0 flex-1">
                                                    <p className="wrap-anywhere text-sm font-semibold text-gray-900">
                                                        {getMovementLabel(
                                                            movement.type
                                                        )}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {formatDate(
                                                            movement.createdAt
                                                        )}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`max-w-[35%] wrap-anywhere text-right text-lg font-bold tabular-nums ${
                                                        incoming
                                                            ? "text-green-600"
                                                            : "text-red-600"
                                                    }`}
                                                >
                                                    {incoming ? "+" : ""}
                                                    {movement.quantity}
                                                </span>

                                            </div>

                                            <dl className="mt-3 border-t border-gray-100 pt-3">
                                                <RecordField
                                                    label="Notes"
                                                    value={
                                                        movement.notes || "—"
                                                    }
                                                />
                                            </dl>

                                        </MobileRecord>
                                    );
                                })}

                            </div>

                            {/* Tablet and desktop movement table */}
                            <div className="hidden min-w-0 overflow-x-auto md:block">

                                <table className="w-full min-w-175 text-left">

                                    <thead>
                                        <tr className="border-b border-gray-200">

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

                                        {history.movements.map((movement) => {
                                            const incoming =
                                                isIncoming(movement.type);

                                            return (
                                                <tr
                                                    key={movement.id}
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
                                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                                                    incoming
                                                                        ? "bg-green-100 text-green-600"
                                                                        : "bg-red-100 text-red-600"
                                                                }`}
                                                            >
                                                                {incoming ? (
                                                                    <ArrowUp size={15} />
                                                                ) : (
                                                                    <ArrowDown size={15} />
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
                                                            className={`text-sm font-semibold tabular-nums ${
                                                                incoming
                                                                    ? "text-green-600"
                                                                    : "text-red-600"
                                                            }`}
                                                        >
                                                            {incoming ? "+" : ""}
                                                            {movement.quantity}
                                                        </span>
                                                    </td>

                                                    <td className="max-w-xs wrap-anywhere px-4 py-4 text-sm text-gray-600">
                                                        {movement.notes || "—"}
                                                    </td>

                                                </tr>
                                            );
                                        })}

                                    </tbody>

                                </table>

                            </div>

                        </>
                    )}

            </div>

        </div>

        {/* Fixed footer */}
        <div className="flex shrink-0 justify-end border-t border-gray-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">

            <button
                type="button"
                onClick={onClose}
                className="min-h-11 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:w-auto"
            >
                Close
            </button>

        </div>

    </ResponsiveModal>
);
}

export default StockHistoryModal;