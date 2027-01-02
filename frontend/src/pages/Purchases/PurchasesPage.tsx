import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import PurchasesTable from "./components/PurchasesTable";
import CreatePurchaseModal from "./components/CreatePurchaseModal";
import {
    getPurchases,
    type Purchase,
} from "../../api/purchases.api";
import PurchaseDetailsModal from "./components/PurchaseDetailsModal";

function PurchasesPage() {
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [selectedPurchaseId, setSelectedPurchaseId] =
        useState<string | null>(null);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const initialProductId =
        searchParams.get("productId") || undefined;

    const quantityParam = Number(searchParams.get("quantity"));

    const initialQuantity =
        Number.isInteger(quantityParam) && quantityParam > 0
            ? quantityParam
            : undefined;

    const loadPurchases = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getPurchases();
            setPurchases(data);
        } catch (error) {
            console.error(error);
            setError("Failed to load purchases");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPurchases();
    }, []);

    useEffect(() => {
        if (initialProductId) {
            setCreateModalOpen(true);
        }
    }, [initialProductId]);

    const filteredPurchases = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return purchases;
        }

        return purchases.filter((purchase) => {
            return (
                purchase.id.toLowerCase().includes(query) ||
                purchase.paymentMethod
                    .toLowerCase()
                    .includes(query) ||
                purchase.notes
                    ?.toLowerCase()
                    .includes(query)
            );
        });
    }, [purchases, search]);

    function handleClosePurchaseModal() {
        setCreateModalOpen(false);

        if (initialProductId) {
            navigate("/purchases", { replace: true });
        }
    }

    return (
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                        Purchases
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage supplier purchases and stock
                        replenishment.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        setCreateModalOpen(true)
                    }
                    className="inline-flex min-h-11 w-full shrink-0 items-center justify-center sm:w-auto gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                    <Plus size={18} />
                    New Purchase
                </button>
            </div>

            <Card>
                <div className="mb-4 flex items-center gap-3">
                    <div className="relative min-w-0 flex-1 sm:max-w-sm">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            aria-label="Search purchases"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search purchases..."
                            className="min-h-11 w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-base sm:text-sm outline-none focus:border-gray-500"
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
                        Loading purchases...
                    </p>
                ) : (
                    <PurchasesTable
                        purchases={filteredPurchases}
                        onView={(purchase) => setSelectedPurchaseId(purchase.id)}
                    />
                )}
            </Card>

            <CreatePurchaseModal
                open={createModalOpen}
                onClose={handleClosePurchaseModal}
                onCreated={loadPurchases}
                initialProductId={initialProductId}
                initialQuantity={initialQuantity}
            />

            <PurchaseDetailsModal
                purchaseId={selectedPurchaseId}
                onClose={() => setSelectedPurchaseId(null)}
            />
        </div>
    );
}

export default PurchasesPage;
