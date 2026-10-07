import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";

import Card from "../../components/ui/Card";
import SalesTable from "./components/SalesTable";
import CreateSaleModal from "./components/CreateSaleModal";
import SaleDetailsModal from "./components/SaleDetailsModal";

import {
    getSales,
    type Sale,
} from "../../api/sales.api";

function SalesPage() {
    const [sales, setSales] = useState<Sale[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [createSaleOpen, setCreateSaleOpen] = useState(false);

    const [selectedSale, setSelectedSale] =
        useState<Sale | null>(null);

    const loadSales = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getSales();

            setSales(data);
        } catch (error) {
            console.error(error);
            setError("Failed to load sales");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSales();
    }, []);

    const filteredSales = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return sales;
        }

        return sales.filter((sale) => {
            return (
                sale.id.toLowerCase().includes(query) ||
                sale.paymentMethod
                    .toLowerCase()
                    .includes(query) ||
                sale.customer?.name
                    .toLowerCase()
                    .includes(query) ||
                sale.customer?.phone
                    .toLowerCase()
                    .includes(query) ||
                sale.notes
                    ?.toLowerCase()
                    .includes(query)
            );
        });
    }, [sales, search]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Sales
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Record sales and manage customer transactions.
                    </p>
                </div>

              <button
            type="button"
            onClick={() => setCreateSaleOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
            <Plus size={18} />
            New Sale
        </button>
            </div>

            {/* Sales list */}
            <Card>
                <div className="mb-4 flex items-center gap-3">
                    <div className="relative max-w-sm flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search sales..."
                            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-gray-500"
                        />
                    </div>
                </div>

                {error && (
                    <p className="mb-4 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading sales...
                    </p>
                ) : (
                    <SalesTable
                        sales={filteredSales}
                        onView={setSelectedSale}
                    />
                )}
            </Card>

            {/* Temporary view placeholder */}
            <SaleDetailsModal
                saleId={selectedSale?.id ?? null}
                onClose={() => setSelectedSale(null)}
            />
                    <CreateSaleModal
            open={createSaleOpen}
            onClose={() => setCreateSaleOpen(false)}
            onCreated={loadSales}
        />
        </div>
    );
}

export default SalesPage;