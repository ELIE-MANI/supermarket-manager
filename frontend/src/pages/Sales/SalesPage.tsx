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
    const [createSaleOpen, setCreateSaleOpen] =
        useState(false);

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
        <div className="min-w-0 space-y-4 sm:space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                        Sales
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Record sales and manage customer transactions.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setCreateSaleOpen(true)}
                    className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 sm:w-auto"
                >
                    <Plus size={18} />
                    New Sale
                </button>

            </div>

            {/* Sales list */}
            <Card>
                <div className="mb-4 flex min-w-0 items-center gap-3">

                    <div className="relative w-full min-w-0 sm:max-w-sm">

                        <Search
                            size={18}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            aria-label="Search sales"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search sales..."
                            className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-base outline-none focus:border-gray-500 sm:text-sm"
                        />

                    </div>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="mb-4 text-sm text-red-600"
                    >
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