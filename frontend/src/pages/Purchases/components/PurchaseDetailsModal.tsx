import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
    getPurchaseById,
    type PurchaseDetails,
} from "../../../api/purchases.api";
import { formatRwf } from "../../../utils/format";

interface PurchaseDetailsModalProps {
    purchaseId: string | null;
    onClose: () => void;
}

function PurchaseDetailsModal({
    purchaseId,
    onClose,
}: PurchaseDetailsModalProps) {
    const [purchase, setPurchase] =
        useState<PurchaseDetails | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!purchaseId) {
            setPurchase(null);
            setError("");
            return;
        }

        const loadPurchase = async () => {
            try {
                setLoading(true);
                setError("");

                const data =
                    await getPurchaseById(purchaseId);

                setPurchase(data);
            } catch (error) {
                console.error(error);
                setError("Failed to load purchase details");
            } finally {
                setLoading(false);
            }
        };

        loadPurchase();
    }, [purchaseId]);

    if (!purchaseId) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Purchase Details
                        </h2>

                        {purchase && (
                            <p className="mt-1 text-sm text-gray-500">
                                #{purchase.id.slice(0, 8)}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="max-h-[calc(90vh-73px)] overflow-y-auto p-6">
                    {loading && (
                        <div className="py-12 text-center text-sm text-gray-500">
                            Loading purchase details...
                        </div>
                    )}

                    {error && (
                        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                            {error}
                        </div>
                    )}

        {!loading && !error && purchase && (
            <div className="space-y-6">
                {/* Purchase information */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Purchase ID
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                            #{purchase.id.slice(0, 8)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Date
                        </p>

                        <p className="mt-1 text-sm text-gray-900">
                            {new Date(
                                purchase.purchaseDate
                            ).toLocaleString(
                                "en-RW",
                                {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                }
                            )}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Payment Method
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                            {purchase.paymentMethod ===
                            "MTN_MOMO"
                                ? "MTN MoMo"
                                : "Cash"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Total
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-900">
                            {formatRwf(
                                purchase.totalAmount
                            )}
                        </p>
                    </div>
                </div>

                {/* Notes */}
                {purchase.notes && (
                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Notes
                        </p>

                        <p className="mt-1 text-sm text-gray-700">
                            {purchase.notes}
                        </p>
                    </div>
                )}

                {/* Items */}
                <div>
                    <div className="mb-3">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Purchased Items
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            {purchase.items.length}{" "}
                            {purchase.items.length ===
                            1
                                ? "item"
                                : "items"}
                        </p>
                    </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                            <th className="px-4 py-3 font-medium">
                                Product
                            </th>

                            <th className="px-4 py-3 text-right font-medium">
                                Quantity
                            </th>

                            <th className="px-4 py-3 text-right font-medium">
                                Unit Cost
                            </th>

                            <th className="px-4 py-3 text-right font-medium">
                                Total Cost
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {purchase.items.map(
                            (item) => (
                                <tr
                                    key={
                                        item.id
                                    }
                                >
                                    <td className="px-4 py-4">
                                        <p className="font-medium text-gray-900">
                                            {
                                                item
                                                    .product
                                                    .name
                                            }
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {
                                                item
                                                    .product
                                                    .sku
                                            }
                                        </p>
                                    </td>

                                    <td className="px-4 py-4 text-right text-gray-700">
                                        {
                                            item.quantity
                                        }
                                    </td>

                                    <td className="px-4 py-4 text-right text-gray-700">
                                        {formatRwf(
                                            item.unitCost
                                        )}
                                    </td>

                                    <td className="px-4 py-4 text-right font-medium text-gray-900">
                                        {formatRwf(
                                            item.totalCost
                                        )}
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>

                    <tfoot>
                        <tr className="border-t border-gray-200 bg-gray-50">
                            <td
                                colSpan={3}
                                className="px-4 py-4 text-right text-sm font-semibold text-gray-700"
                            >
                                Purchase Total
                            </td>

                            <td className="px-4 py-4 text-right text-base font-bold text-gray-900">
                                {formatRwf(
                                    purchase.totalAmount
                                )}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
                </div>
            </div>
        )}
                </div>
            </div>
        </div>
    );
}

export default PurchaseDetailsModal;