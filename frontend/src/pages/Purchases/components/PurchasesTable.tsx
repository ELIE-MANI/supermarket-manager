import { Eye } from "lucide-react";

import type { Purchase } from "../../../api/purchases.api";
import { formatRwf } from "../../../utils/format";

interface PurchasesTableProps {
    purchases: Purchase[];
    onView: (purchase: Purchase) => void;
}

function PurchasesTable({
    purchases,
    onView,
}: PurchasesTableProps) {
    if (purchases.length === 0) {
        return (
            <div className="py-12 text-center">
                <p className="text-sm font-medium text-gray-700">
                    No purchases found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                    Purchases will appear here once you record them.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                        <th className="px-4 py-3 font-medium">
                            Purchase
                        </th>
                        <th className="px-4 py-3 font-medium">
                            Date
                        </th>
                        <th className="px-4 py-3 font-medium">
                            Payment
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                            Total
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                            Action
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                    {purchases.map((purchase) => (
                        <tr
                            key={purchase.id}
                            className="hover:bg-gray-50"
                        >
                            <td className="px-4 py-4">
                                <p className="font-medium text-gray-900">
                                    #{purchase.id.slice(0, 8)}
                                </p>

                                {purchase.notes && (
                                    <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                        {purchase.notes}
                                    </p>
                                )}
                            </td>

                            <td className="px-4 py-4 text-gray-600">
                                {new Date(
                                    purchase.purchaseDate
                                ).toLocaleDateString("en-RW", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })}
                            </td>

                            <td className="px-4 py-4">
                                <span
                                    className={
                                        purchase.paymentMethod ===
                                        "CASH"
                                            ? "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700"
                                            : "rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800"
                                    }
                                >
                                    {purchase.paymentMethod ===
                                    "MTN_MOMO"
                                        ? "MTN MoMo"
                                        : "Cash"}
                                </span>
                            </td>

                            <td className="px-4 py-4 text-right font-medium text-gray-900">
                                {formatRwf(
                                    purchase.totalAmount
                                )}
                            </td>

                            <td className="px-4 py-4 text-right">
                                <button
                                    type="button"
                                    onClick={() =>
                                        onView(purchase)
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    <Eye size={15} />
                                    View
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default PurchasesTable;