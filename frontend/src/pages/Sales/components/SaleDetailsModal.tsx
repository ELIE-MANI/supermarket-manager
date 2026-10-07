import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
    getSaleById,
    type SaleDetails,
} from "../../../api/sales.api";

import { formatRwf } from "../../../utils/format";

interface SaleDetailsModalProps {
    saleId: string | null;
    onClose: () => void;
}

function SaleDetailsModal({
    saleId,
    onClose,
}: SaleDetailsModalProps) {
    const [sale, setSale] =
        useState<SaleDetails | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    useEffect(() => {
        if (!saleId) {
            setSale(null);
            return;
        }

        const loadSale = async () => {
            try {
                setLoading(true);
                setError("");

                const data =
                    await getSaleById(saleId);

                setSale(data);
            } catch (error) {
                console.error(error);
                setError(
                    "Failed to load sale details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadSale();
    }, [saleId]);

    if (!saleId) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Sale Details
                        </h2>

                        {sale && (
                            <p className="mt-1 text-sm text-gray-500">
                                #{sale.id.slice(0, 8)}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="max-h-[calc(90vh-73px)] overflow-y-auto p-6">
                    {loading && (
                        <div className="py-12 text-center text-sm text-gray-500">
                            Loading sale details...
                        </div>
                    )}

                    {error && (
                        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {!loading && !error && sale && (
                        <div className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-4">
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Date
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {new Date(
                                            sale.saleDate
                                        ).toLocaleString(
                                            "en-RW",
                                            {
                                                dateStyle:
                                                    "medium",
                                                timeStyle:
                                                    "short",
                                            }
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Customer
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {sale.customer
                                            ?.name ??
                                            "Walk-in customer"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Payment
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {sale.paymentMethod ===
                                        "MTN_MOMO"
                                            ? "MTN MoMo"
                                            : sale.paymentMethod ===
                                              "CREDIT"
                                            ? "Credit"
                                            : "Cash"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Phone
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {sale.customer
                                            ?.phone ??
                                            "—"}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                                    Items
                                </h3>

                                <div className="overflow-x-auto rounded-lg border border-gray-200">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                                <th className="px-4 py-3">
                                                    Product
                                                </th>

                                                <th className="px-4 py-3 text-right">
                                                    Qty
                                                </th>

                                                <th className="px-4 py-3 text-right">
                                                    Buying Cost
                                                </th>

                                                <th className="px-4 py-3 text-right">
                                                    Selling Price
                                                </th>

                                                <th className="px-4 py-3 text-right">
                                                    Total
                                                </th>

                                                <th className="px-4 py-3 text-right">
                                                    Profit
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                            {sale.items.map(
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

                                                        <td className="px-4 py-4 text-right text-gray-700">
                                                            {formatRwf(
                                                                item.unitPrice
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-4 text-right font-medium text-gray-900">
                                                            {formatRwf(
                                                                item.totalPrice
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-4 text-right font-medium text-gray-900">
                                                            {formatRwf(
                                                                item.grossProfit
                                                            )}
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="rounded-lg bg-gray-50 p-4">
                                    <p className="text-sm text-gray-500">
                                        Sale Total
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-gray-900">
                                        {formatRwf(
                                            sale.totalAmount
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-gray-50 p-4">
                                    <p className="text-sm text-gray-500">
                                        Cost of Goods
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-gray-900">
                                        {formatRwf(
                                            sale.totalCost
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-gray-50 p-4">
                                    <p className="text-sm text-gray-500">
                                        Gross Profit
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-gray-900">
                                        {formatRwf(
                                            sale.grossProfit
                                        )}
                                    </p>
                                </div>
                            </div>

                            {sale.notes && (
                                <div>
                                    <p className="text-xs font-medium text-gray-500">
                                        Notes
                                    </p>

                                    <p className="mt-1 text-sm text-gray-700">
                                        {sale.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SaleDetailsModal;