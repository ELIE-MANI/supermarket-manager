import { useEffect, useState } from "react";
import ResponsiveModal from "../../../components/ui/ResponsiveModal";
import { MobileRecord, RecordField } from "../../../components/ui/MobileRecord";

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
    const [loadedPurchase, setPurchase] =
        useState<PurchaseDetails | null>(null);
    const purchase = loadedPurchase?.id === purchaseId ? loadedPurchase : null;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!purchaseId) {
            setPurchase(null);
            setError("");
            return;
        }

        let active = true;

        const loadPurchase = async () => {
            try {
                setPurchase(null);
                setLoading(true);
                setError("");

                const data =
                    await getPurchaseById(purchaseId);

                if (active) {
                    setPurchase(data);
                }
            } catch (error) {
                if (!active) return;
                console.error(error);
                setError("Failed to load purchase details");
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadPurchase();

        return () => {
            active = false;
        };
    }, [purchaseId]);

    if (!purchaseId) {
        return null;
    }

    return (
        <ResponsiveModal
            open={Boolean(purchaseId)}
            title="Purchase Details"
            description={`#${purchaseId.slice(0, 8)}`}
            onClose={onClose}
            size="lg"
        >
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                {loading && (
                    <p className="py-12 text-center text-sm text-gray-500">
                        Loading purchase details...
                    </p>
                )}
                {error && (
                    <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {!loading && !error && purchase && (
                    <div className="space-y-5 wrap-anywhere">
                        <dl className="grid gap-3 sm:grid-cols-2">
                            <RecordField
                                label="Date"
                                value={new Date(purchase.purchaseDate).toLocaleString("en-RW", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                })}
                            />
                            <RecordField
                                label="Payment Method"
                                value={purchase.paymentMethod === "MTN_MOMO" ? "MTN MoMo" : "Cash"}
                            />
                        </dl>

                        {purchase.notes && (
                            <div className="rounded-lg bg-gray-50 p-3">
                                <p className="text-xs font-medium text-gray-500">Notes</p>
                                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                                    {purchase.notes}
                                </p>
                            </div>
                        )}

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-gray-900">
                                Purchased Items ({purchase.items.length})
                            </h3>
                            <div className="space-y-3 md:hidden">
                                {purchase.items.map((item) => (
                                    <MobileRecord key={item.id}>
                                        <h4 className="text-sm font-semibold text-gray-900">
                                            {item.product.name}
                                        </h4>
                                        <p className="mt-1 text-xs text-gray-500">{item.product.sku}</p>
                                        <dl className="mt-3 grid grid-cols-2 gap-3">
                                            <RecordField label="Quantity" value={item.quantity} />
                                            <RecordField label="Unit Cost" value={formatRwf(item.unitCost)} />
                                            <RecordField
                                                className="col-span-2"
                                                label="Total Cost"
                                                value={formatRwf(item.totalCost)}
                                            />
                                        </dl>
                                    </MobileRecord>
                                ))}
                            </div>

                            <div className="hidden overflow-x-auto rounded-lg border border-gray-200 md:block">
                                <table className="w-full min-w-[620px] text-right text-sm">
                                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                        <tr>
                                            <th className="w-2/5 px-4 py-3 text-left">Product</th>
                                            <th className="px-4 py-3">Quantity</th>
                                            <th className="px-4 py-3">Unit Cost</th>
                                            <th className="px-4 py-3">Total Cost</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 tabular-nums">
                                        {purchase.items.map((item) => (
                                            <tr key={item.id}>
                                                <td className="p-4 text-left">
                                                    <p className="font-medium text-gray-900">{item.product.name}</p>
                                                    <p className="mt-1 text-xs text-gray-500">{item.product.sku}</p>
                                                </td>
                                                <td className="p-4">{item.quantity}</td>
                                                <td className="p-4">{formatRwf(item.unitCost)}</td>
                                                <td className="p-4 font-medium">{formatRwf(item.totalCost)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                )}
            </div>

            <footer className="flex shrink-0 flex-col gap-3 border-t border-gray-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-end sm:px-6 sm:py-4">
                {!loading && !error && purchase && (
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-600">Purchase Total</span>
                        <span className="wrap-anywhere text-lg font-bold tabular-nums text-gray-900">
                            {formatRwf(purchase.totalAmount)}
                        </span>
                    </div>
                )}
                <button
                    type="button"
                    onClick={onClose}
                    className="min-h-11 rounded-lg border border-gray-300 px-5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Close
                </button>
            </footer>
        </ResponsiveModal>
    );
}

export default PurchaseDetailsModal;
