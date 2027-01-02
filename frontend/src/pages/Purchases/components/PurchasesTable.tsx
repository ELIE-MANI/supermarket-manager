import { Eye } from "lucide-react";

import type { Purchase } from "../../../api/purchases.api";
import { MobileRecord, RecordField } from "../../../components/ui/MobileRecord";
import { formatRwf } from "../../../utils/format";

interface PurchasesTableProps {
    purchases: Purchase[];
    onView: (purchase: Purchase) => void;
}

function formatPurchaseDate(date: string) {
    return new Date(date).toLocaleDateString("en-RW", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function PaymentBadge({ method }: { method: Purchase["paymentMethod"] }) {
    const colors = method === "CASH"
        ? "bg-gray-100 text-gray-700"
        : "bg-yellow-100 text-yellow-800";

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${colors}`}>
            {method === "MTN_MOMO" ? "MTN MoMo" : "Cash"}
        </span>
    );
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
        <>
            <div className="space-y-3 md:hidden">
                {purchases.map((purchase) => (
                    <MobileRecord key={purchase.id} className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-gray-900">
                                #{purchase.id.slice(0, 8)}
                            </h3>
                            <PaymentBadge method={purchase.paymentMethod} />
                        </div>
                        <dl className="grid grid-cols-2 gap-3">
                            <RecordField label="Date" value={formatPurchaseDate(purchase.purchaseDate)} />
                            <RecordField label="Total" value={formatRwf(purchase.totalAmount)} />
                        </dl>
                        {purchase.notes && (
                            <p className="wrap-anywhere text-sm text-gray-600">{purchase.notes}</p>
                        )}
                        <button
                            type="button"
                            onClick={() => onView(purchase)}
                            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <Eye size={16} />
                            View Details
                        </button>
                    </MobileRecord>
                ))}
            </div>

            <div className="hidden min-w-0 overflow-x-auto md:block">
                <table className="w-full min-w-[680px] text-left text-sm">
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
                                    {formatPurchaseDate(purchase.purchaseDate)}
                                </td>

                                <td className="px-4 py-4">
                                    <PaymentBadge method={purchase.paymentMethod} />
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
                                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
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
        </>
    );
}

export default PurchasesTable;
