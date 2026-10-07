import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
    getCustomers,
    type Customer,
} from "../../api/customers.api";
import CustomerDetailsModal from "./CustomerDetailsModal";
import Card from "../../components/ui/Card";
import RecordCustomerPaymentModal from "./RecordCustomerPaymentModal";
import AddCustomerModal from "./AddCustomerModal";


export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedCustomerId, setSelectedCustomerId] =
    useState<string | null>(null);
    const [paymentCustomer, setPaymentCustomer] =
    useState<{
        id: string;
        name: string;
        outstandingBalance: number;
    } | null>(null);

    const [customerDetailsKey, setCustomerDetailsKey] =
    useState(0);

    const [addCustomerOpen, setAddCustomerOpen] =
    useState(false);

    const loadCustomers = async () => {
        try {
            setLoading(true);

            const data = await getCustomers();

            setCustomers(data);
        } catch (error) {
            console.error("Failed to load customers:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const filteredCustomers = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return customers;
        }

        return customers.filter((customer) =>
            [customer.name, customer.phone]
                .filter(Boolean)
                .some((value) =>
                    value.toLowerCase().includes(query)
                )
        );
    }, [customers, search]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Customers
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage customers and outstanding credit balances.
                    </p>
                </div>

                <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                   onClick={() => setAddCustomerOpen(true)}
                >
                    <Plus size={18} />
                    Add Customer
                </button>
            </div>

            <Card>
        <div className="mb-4 flex items-center gap-3">
            <div className="relative flex-1">
                <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                    type="text"
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    placeholder="Search by customer name or phone..."
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-slate-400"
                />
            </div>
        </div>

        {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">
                Loading customers...
            </div>
        ) : filteredCustomers.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
                No customers found.
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                            <th className="px-4 py-3 font-medium">
                                Customer
                            </th>

                            <th className="px-4 py-3 font-medium">
                                Phone
                            </th>

                            <th className="px-4 py-3 font-medium">
                                Status
                            </th>

                            <th className="px-4 py-3 text-right font-medium">
                                Action
                            </th>
                        </tr>
                    </thead>

            <tbody>
                {filteredCustomers.map((customer) => (
                    <tr
                        key={customer.id}
                        className="border-b border-slate-100 last:border-0"
                    >
                        <td className="px-4 py-4">
                            <div className="font-medium text-slate-900">
                                {customer.name}
                            </div>
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                            {customer.phone || "—"}
                        </td>

                        <td className="px-4 py-4">
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                Active
                            </span>
                        </td>

                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                                setSelectedCustomerId(customer.id)
                            }
                            className="text-sm font-medium text-slate-700 hover:text-slate-900"
                            >
                            View
                            </button>
                        </td>
                    </tr>
                        ))}
                    </tbody>
                </table>
            </div>
                )}
            </Card>
          {selectedCustomerId && (
    <CustomerDetailsModal
        key={customerDetailsKey}
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
        onRecordPayment={(
            customerName,
            outstandingBalance
        ) => {
            setPaymentCustomer({
                id: selectedCustomerId,
                name: customerName,
                outstandingBalance,
            });
        }}
    />
)}

{paymentCustomer && (
    <RecordCustomerPaymentModal
        customerId={paymentCustomer.id}
        customerName={paymentCustomer.name}
        outstandingBalance={
            paymentCustomer.outstandingBalance
        }
        onClose={() => setPaymentCustomer(null)}
        onSuccess={() => {
            setPaymentCustomer(null);
            setCustomerDetailsKey((value) => value + 1);
        }}
    />
)}
{addCustomerOpen && (
    <AddCustomerModal
        onClose={() => setAddCustomerOpen(false)}
        onCreated={() => {
            setAddCustomerOpen(false);
            loadCustomers();
        }}
    />
)}
        </div>
    );
}