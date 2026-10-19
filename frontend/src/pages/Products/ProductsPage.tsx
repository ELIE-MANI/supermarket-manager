    import { useEffect, useMemo, useState } from "react";
    import { Package, Plus, Search,Pencil } from "lucide-react";
    import AddProductModal from "../../components/products/AddProductModal";
    import Card from "../../components/ui/Card";
    import { getProducts, type Product } from "../../api/products.api";
    import { getStock, type StockItem } from "../../api/stock.api";
    import { formatRwf } from "../../utils/format";
    import EditProductModal from "../../components/products/EditProductModal";

    function ProductsPage() {
        const [products, setProducts] = useState<Product[]>([]);
        const [stock, setStock] = useState<StockItem[]>([]);
        const [search, setSearch] = useState("");
        const [loading, setLoading] = useState(true);
        const [error, setError] = useState("");
        const [addProductOpen, setAddProductOpen] = useState(false);
        const [editingProduct, setEditingProduct] = useState<Product | null>(null);


    async function loadProducts() {
        try {
            setLoading(true);
            setError("");

            const [productsData, stockData] = await Promise.all([
                getProducts(),
                getStock(),
            ]);

            setProducts(productsData);
            setStock(stockData);
        } catch (error) {
            console.error(error);
            setError("Failed to load products.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProducts();
    }, []);

        const stockByProductId = useMemo(() => {
            return new Map(
                stock.map((item) => [item.productId, item])
            );
        }, [stock]);


    const inventorySummary = useMemo(() => {
        const totalUnits = stock.reduce(
            (total, item) => total + item.currentStock,
            0
        );

        const totalStockValue = stock.reduce(
            (total, item) => total + item.stockValue,
            0
        );

        const lowStockProducts = stock.filter(
            (item) => item.status === "LOW_STOCK"
        ).length;

        const outOfStockProducts = stock.filter(
            (item) => item.status === "OUT_OF_STOCK"
        ).length;

        return {
            totalProducts: products.length,
            totalUnits,
            totalStockValue,
            lowStockProducts,
            outOfStockProducts,
        };
    }, [products, stock]);

        const filteredProducts = useMemo(() => {
            const searchTerm = search.trim().toLowerCase();

            if (!searchTerm) {
                return products;
            }

            return products.filter((product) => {
                return (
                    product.name.toLowerCase().includes(searchTerm) ||
                    product.sku.toLowerCase().includes(searchTerm) ||
                    product.barcode?.toLowerCase().includes(searchTerm)
                );
            });
        }, [products, search]);

        function getStatusClasses(status: StockItem["status"]) {
            if (status === "OUT_OF_STOCK") {
                return "bg-red-100 text-red-700";
            }

            if (status === "LOW_STOCK") {
                return "bg-yellow-100 text-yellow-700";
            }

            return "bg-green-100 text-green-700";
        }

        if (loading) {
            return (
                <div className="flex min-h-75 items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Loading products...
                    </p>
                </div>
            );
        }

        if (error) {
            return (
                <Card>
                    <p className="text-sm text-red-600">
                        {error}
                    </p>
                </Card>
            );
        }

        return (
            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Products
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage your products and monitor stock levels.
                        </p>
                    </div>

                <button
                        type="button"
                        onClick={() => setAddProductOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                    >
                        <Plus size={18} />
                        Add Product
                    </button>
                </div>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
            <p className="text-sm text-gray-500">
                Total Products
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
                {inventorySummary.totalProducts}
            </p>
        </Card>

        <Card>
            <p className="text-sm text-gray-500">
                Total Units
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
                {inventorySummary.totalUnits}
            </p>
        </Card>

        <Card>
            <p className="text-sm text-gray-500">
                Stock Value
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
                {formatRwf(inventorySummary.totalStockValue)}
            </p>
        </Card>

        <Card>
            <p className="text-sm text-gray-500">
                Stock Alerts
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
                {inventorySummary.lowStockProducts +
                    inventorySummary.outOfStockProducts}
            </p>
            <p className="mt-1 text-xs text-gray-500">
                {inventorySummary.lowStockProducts} low stock ·{" "}
                {inventorySummary.outOfStockProducts} out of stock
            </p>
        </Card>
    </div>

                <Card>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Product Inventory
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                {products.length} product
                                {products.length !== 1 ? "s" : ""} in your catalog.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-sm">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search products..."
                                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-gray-500"
                            />
                        </div>
                    </div>

                    <div className="mt-6 overflow-x-auto">
                        {filteredProducts.length === 0 ? (
                            <div className="py-10 text-center">
                                <Package
                                    size={32}
                                    className="mx-auto text-gray-400"
                                />
                                <p className="mt-3 text-sm text-gray-500">
                                    No products found.
                                </p>
                            </div>
                        ) : (
                            <table className="w-full min-w-225 text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                                        <th className="px-3 py-3 font-medium">
                                            Product
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            SKU
                                        </th>
                                        <th className="px-3 py-3 text-right font-medium">
                                            Buying Price
                                        </th>
                                        <th className="px-3 py-3 text-right font-medium">
                                            Selling Price
                                        </th>
                                        <th className="px-3 py-3 text-right font-medium">
                                            Stock
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-3 py-3 text-right font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

        <tbody>
            {filteredProducts.map((product) => {
                const stockItem =
                    stockByProductId.get(product.id);

                return (
                    <tr
                        key={product.id}
                        className="border-b border-gray-100 last:border-0"
                    >
                        <td className="px-3 py-4">
                            <div>
                                <p className="font-medium text-gray-900">
                                    {product.name}
                                </p>
                                {product.barcode && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        Barcode:{" "}
                                        {product.barcode}
                                    </p>
                                )}
                            </div>
                        </td>

                        <td className="px-3 py-4 text-gray-600">
                            {product.sku}
                        </td>

                        <td className="px-3 py-4 text-right text-gray-700">
                            {formatRwf(
                                product.buyingPrice
                            )}
                        </td>

                        <td className="px-3 py-4 text-right font-medium text-gray-900">
                            {formatRwf(
                                product.sellingPrice
                            )}
                        </td>

                        <td className="px-3 py-4 text-right font-medium text-gray-900">
                            {stockItem?.currentStock ?? 0}
                        </td>

                        <td className="px-3 py-4">
                            {stockItem ? (
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                                        stockItem.status
                                    )}`}
                                >
                                    {stockItem.status
                                        .replaceAll(
                                            "_",
                                            " "
                                        )}
                                </span>
                            ) : (
                                <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                                    No Stock Data
                                </span>
                            )}
                        </td>
                        <td className="px-3 py-4 text-right">
                    <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        aria-label={`Edit ${product.name}`}
                    >
                        <Pencil size={15} />
                        Edit
                    </button>
                </td>
                </tr>
                );
            })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </Card>
                <AddProductModal
                open={addProductOpen}
                onClose={() => setAddProductOpen(false)}
                onCreated={loadProducts}
            />
            <EditProductModal
                open={editingProduct !== null}
                product={editingProduct}
                onClose={() => setEditingProduct(null)}
                onUpdated={() => {
                    void loadProducts();
                }}
                />
            </div>
        );
    }

    export default ProductsPage;