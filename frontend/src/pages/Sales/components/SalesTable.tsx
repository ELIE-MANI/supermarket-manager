import { Eye } from "lucide-react";

import type {
    Sale,
    SalePaymentMethod,
} from "../../../api/sales.api";

import {
    MobileRecord,
    RecordField,
} from "../../../components/ui/MobileRecord";

import { formatRwf } from "../../../utils/format";

interface SalesTableProps {
    sales: Sale[];
    onView: (sale: Sale) => void;
}

function PaymentBadge({
    method,
}: {
    method: SalePaymentMethod;
}) {
    const styles = {
        CASH: "bg-gray-100 text-gray-700",
        MTN_MOMO: "bg-yellow-100 text-yellow-800",
        CREDIT: "bg-blue-100 text-blue-800",
    };

    const labels = {
        CASH: "Cash",
        MTN_MOMO: "MTN MoMo",
        CREDIT: "Credit",
    };

    return (
        <span
            className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium ${styles[method]}`}
        >
            {labels[method]}
        </span>
    );
}

function formatSaleDate(date: string) {
    return new Date(date).toLocaleDateString("en-RW", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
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
        <>
            {/* Mobile sales cards */}
            <div className="space-y-3 md:hidden">

                {sales.map((sale) => (
                    <MobileRecord key={sale.id}>

                        <div className="flex flex-wrap items-start justify-between gap-2">

                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900">
                                    #{sale.id.slice(0, 8)}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {formatSaleDate(sale.saleDate)}
                                </p>
                            </div>

                            <PaymentBadge
                                method={sale.paymentMethod}
                            />

                        </div>

                        <div className="mt-3">

                            <p className="text-xs text-gray-500">
                                Sale Total
                            </p>

                            <p className="mt-1 wrap-anywhere text-xl font-bold tabular-nums text-gray-900">
                                {formatRwf(sale.totalAmount)}
                            </p>

                        </div>

                        <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">

                            <RecordField
                                label="Customer"
                                value={
                                    sale.customer?.name ??
                                    "Walk-in customer"
                                }
                            />

                            <RecordField
                                label="Phone"
                                value={
                                    sale.customer?.phone ?? "—"
                                }
                            />

                        </dl>

                        {sale.notes && (
                            <div className="mt-3 rounded-lg bg-gray-50 p-3">

                                <p className="text-xs text-gray-500">
                                    Notes
                                </p>

                                <p className="mt-1 wrap-anywhere text-sm text-gray-700">
                                    {sale.notes}
                                </p>

                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => onView(sale)}
                            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <Eye size={16} />
                            View Details
                        </button>

                    </MobileRecord>
                ))}

            </div>

            {/* Tablet and desktop table */}
            <div className="hidden min-w-0 overflow-x-auto md:block">

                <table className="w-full min-w-[720px] text-left text-sm">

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

                                <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                    {formatSaleDate(sale.saleDate)}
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

                                <td className="whitespace-nowrap px-4 py-4">
                                    <PaymentBadge
                                        method={sale.paymentMethod}
                                    />
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-right font-medium tabular-nums text-gray-900">
                                    {formatRwf(sale.totalAmount)}
                                </td>

                                <td className="px-4 py-4 text-right">

                                    <button
                                        type="button"
                                        onClick={() => onView(sale)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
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

export default SalesTable;