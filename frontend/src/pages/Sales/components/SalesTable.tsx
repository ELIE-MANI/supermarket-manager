import { Eye } from "lucide-react";

import type { Sale } from "../../../api/sales.api";
import { formatRwf } from "../../../utils/format";

interface SalesTableProps {
    sales: Sale[];
    onView: (sale: Sale) => void;
}

function SalesTable({
    sales,
    onView,
}: SalesTableProps) {
    if (sales.length === 0) {
        return (
            <div className="py-12 text-center">
                <p className="text-sm font-medium text-gray-700">
                    No sales found
                </p>

                <p className="mt-1 text-sm text-gray-500">
                    Sales will appear here once you record them.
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
                            Sale
                        </th>

                        <th className="px-4 py-3 font-medium">
                            Date
                        </th>

                        <th className="px-4 py-3 font-medium">
                            Customer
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
                    {sales.map((sale) => (
                        <tr
                            key={sale.id}
                            className="hover:bg-gray-50"
                        >
                            <td className="px-4 py-4">
                                <p className="font-medium text-gray-900">
                                    #{sale.id.slice(0, 8)}
                                </p>

                                {sale.notes && (
                                    <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                        {sale.notes}
                                    </p>
                                )}
                            </td>

                            <td className="px-4 py-4 text-gray-600">
                                {new Date(
                                    sale.saleDate
                                ).toLocaleDateString("en-RW", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })}
                            </td>

                            <td className="px-4 py-4">
                                {sale.customer ? (
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {sale.customer.name}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {sale.customer.phone}
                                        </p>
                                    </div>
                                ) : (
                                    <span className="text-gray-400">
                                        Walk-in customer
                                    </span>
                                )}
                            </td>

                            <td className="px-4 py-4">
                                <span
                                    className={
                                        sale.paymentMethod ===
                                        "CASH"
                                            ? "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700"
                                            : sale.paymentMethod ===
                                              "MTN_MOMO"
                                            ? "rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800"
                                            : "rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800"
                                    }
                                >
                                    {sale.paymentMethod ===
                                    "MTN_MOMO"
                                        ? "MTN MoMo"
                                        : sale.paymentMethod ===
                                          "CREDIT"
                                        ? "Credit"
                                        : "Cash"}
                                </span>
                            </td>

                            <td className="px-4 py-4 text-right font-medium text-gray-900">
                                {formatRwf(sale.totalAmount)}
                            </td>

                            <td className="px-4 py-4 text-right">
                                <button
                                    type="button"
                                    onClick={() => onView(sale)}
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

export default SalesTable;