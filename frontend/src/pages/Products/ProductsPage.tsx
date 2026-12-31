    import { useEffect, useMemo, useState } from "react";
    import { Package, Plus, Search,Pencil } from "lucide-react";
    import AddProductModal from "../../components/products/AddProductModal";
    import Card from "../../components/ui/Card";
    import { getProducts, type Product } from "../../api/products.api";
    import { getStock, type StockItem } from "../../api/stock.api";
    import { formatRwf } from "../../utils/format";
    import EditProductModal from "../../components/products/EditProductModal";
    import {
    MobileRecord,
    RecordField,
} from "../../components/ui/MobileRecord";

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
        function renderStockStatus(stockItem?: StockItem) {
    if (!stockItem) {
        return (
            <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                No Stock Data
            </span>
        );
    }

    return (
        <span
            className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                stockItem.status
            )}`}
        >
            {stockItem.status.replaceAll("_", " ")}
        </span>
    );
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
               <div className="min-w-0 space-y-4 sm:space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div >
                        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                            Products
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage your products and monitor stock levels.
                        </p>
                    </div>

                <button
                        type="button"
                        onClick={() => setAddProductOpen(true)}
                   className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 sm:w-auto"
                   >
                        <Plus size={18} />
                        Add Product
                    </button>
                </div>
         <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
         <Card>
            <p className="text-sm text-gray-500">
                Total Products
            </p>
            <p className="mt-2 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl lg:text-2xl">
                {inventorySummary.totalProducts}
            </p>
        </Card>

        <Card>
            <p className="text-sm text-gray-500">
                Total Units
            </p>
            <p className="mt-2 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl lg:text-2xl">
                {inventorySummary.totalUnits}
            </p>
        </Card>

        <Card>
            <p className="text-sm text-gray-500">
                Stock Value
            </p>
            <p className="mt-2 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl lg:text-2xl">
                {formatRwf(inventorySummary.totalStockValue)}
            </p>
        </Card>

        <Card>
            <p className="text-sm text-gray-500">
                Stock Alerts
            </p>
            <p className="mt-2 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl lg:text-2xl">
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
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="search"
                                value={search}
                                aria-label="Search products"
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search products..."
                            className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-base outline-none focus:border-gray-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div className="mt-4 min-w-0 sm:mt-6">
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
    <>
        {/* Mobile product cards */}
        <div className="space-y-3 md:hidden">

            {filteredProducts.map((product) => {
                const stockItem =
                    stockByProductId.get(product.id);

                return (
                    <MobileRecord key={product.id}>

                        <div className="flex flex-wrap items-start justify-between gap-2">

                            <div className="min-w-0">
                                <h3 className="wrap-anywhere text-sm font-semibold text-gray-900">
                                    {product.name}
                                </h3>

                                <p className="mt-1 wrap-anywhere text-xs text-gray-500">
                                    SKU: {product.sku}
                                </p>

                                {product.barcode && (
                                    <p className="mt-1 wrap-anywhere text-xs text-gray-500">
                                        Barcode: {product.barcode}
                                    </p>
                                )}
                            </div>

                            {renderStockStatus(stockItem)}

                        </div>

                        <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">

                            <RecordField
                                label="Buying Price"
                                value={formatRwf(
                                    product.buyingPrice
                                )}
                            />

                            <RecordField
                                label="Selling Price"
                                value={formatRwf(
                                    product.sellingPrice
                                )}
                            />

                            <RecordField
                                label="Current Stock"
                                value={
                                    stockItem?.currentStock ?? 0
                                }
                            />

                            <RecordField
                                label="Minimum Stock"
                                value={product.minimumStock}
                            />

                        </dl>

                        <button
                            type="button"
                            onClick={() =>
                                setEditingProduct(product)
                            }
                            aria-label={`Edit ${product.name}`}
                            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <Pencil size={16} />
                            Edit Product
                        </button>

                    </MobileRecord>
                );
            })}

        </div>

        {/* Tablet and desktop table */}
        <div className="hidden min-w-0 overflow-x-auto md:block">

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
                        {renderStockStatus(stockItem)}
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
        </div>
    </>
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