import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

import {
    createSale,
    type CreateSaleInput,
    type SalePaymentMethod,
} from "../../../api/sales.api";

import {
    getProducts,
    type Product,
} from "../../../api/products.api";

import {
    getStock,
    type StockItem,
} from "../../../api/stock.api";

import {
    getCustomers,
    type Customer,
} from "../../../api/customers.api";

import { formatRwf } from "../../../utils/format";

interface SaleRow {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
}

interface CreateSaleModalProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
}

function CreateSaleModal({
    open,
    onClose,
    onCreated,
}: CreateSaleModalProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [stock, setStock] = useState<StockItem[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);

    const [items, setItems] = useState<SaleRow[]>([
        {
            id: crypto.randomUUID(),
            productId: "",
            quantity: 1,
            unitPrice: 0,
        },
    ]);

    const [paymentMethod, setPaymentMethod] =
        useState<SalePaymentMethod>("CASH");

    const [customerId, setCustomerId] = useState("");

    const [notes, setNotes] = useState("");

    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
    if (!open) {
        return;
    }

    const previousOverflow =
        document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
        document.body.style.overflow =
            previousOverflow;
    };
}, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const loadData = async () => {
            try {
                setLoadingData(true);
                setError("");

                const [
                    productsData,
                    stockData,
                    customersData,
                ] = await Promise.all([
                    getProducts(),
                    getStock(),
                    getCustomers(),
                ]);

                setProducts(productsData);
                setStock(stockData);
                setCustomers(
                    customersData.filter(
                        (customer: { isActive: any; }) => customer.isActive
                    )
                );
            } catch (error) {
                console.error(error);
                setError("Failed to load sale data");
            } finally {
                setLoadingData(false);
            }
        };

        loadData();
    }, [open]);

    const stockByProductId = useMemo(() => {
        return new Map(
            stock.map((item) => [
                item.productId,
                item.currentStock,
            ])
        );
    }, [stock]);

    const updateItem = (
        rowId: string,
        updates: Partial<SaleRow>
    ) => {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === rowId
                    ? { ...item, ...updates }
                    : item
            )
        );
    };

    const handleProductChange = (
        rowId: string,
        productId: string
    ) => {
        const product = products.find(
            (item) => item.id === productId
        );

        updateItem(rowId, {
            productId,
            unitPrice: product
                ? Number(product.sellingPrice)
                : 0,
            quantity: 1,
        });
    };

    const addItem = () => {
        setItems((currentItems) => [
            ...currentItems,
            {
                id: crypto.randomUUID(),
                productId: "",
                quantity: 1,
                unitPrice: 0,
            },
        ]);
    };

    const removeItem = (rowId: string) => {
        if (items.length === 1) {
            return;
        }

        setItems((currentItems) =>
            currentItems.filter(
                (item) => item.id !== rowId
            )
        );
    };

    const totalAmount = useMemo(() => {
        return items.reduce((total, item) => {
            return (
                total +
                item.quantity * item.unitPrice
            );
        }, 0);
    }, [items]);

    const resetForm = () => {
        setItems([
            {
                id: crypto.randomUUID(),
                productId: "",
                quantity: 1,
                unitPrice: 0,
            },
        ]);

        setPaymentMethod("CASH");
        setCustomerId("");
        setNotes("");
        setError("");
    };

    const handleClose = () => {
        if (loading) {
            return;
        }

        resetForm();
        onClose();
    };

    const handleSubmit = async (
        event: React.FormEvent
    ) => {
        event.preventDefault();

        setError("");

        if (items.length === 0) {
            setError(
                "Sale must contain at least one item."
            );
            return;
        }

        for (const item of items) {
            if (!item.productId) {
                setError(
                    "Please select a product for every row."
                );
                return;
            }

            if (
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                setError(
                    "Quantity must be a positive whole number."
                );
                return;
            }

            if (
                !Number.isFinite(item.unitPrice) ||
                item.unitPrice < 0
            ) {
                setError(
                    "Selling price must be a valid number."
                );
                return;
            }

            const availableStock =
                stockByProductId.get(item.productId) ?? 0;

            if (item.quantity > availableStock) {
                const product = products.find(
                    (product) =>
                        product.id === item.productId
                );

                setError(
                    `${product?.name ?? "Product"} only has ${availableStock} unit(s) in stock.`
                );
                return;
            }
        }

        if (
            paymentMethod === "CREDIT" &&
            !customerId
        ) {
            setError(
                "Please select a customer for a credit sale."
            );
            return;
        }

        const input: CreateSaleInput = {
            paymentMethod,
            customerId:
                paymentMethod === "CREDIT"
                    ? customerId
                    : undefined,
            items: items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
            })),
            notes: notes.trim() || undefined,
        };

        try {
            setLoading(true);

            await createSale(input);

            resetForm();
            onCreated();
            onClose();
        } catch (error: any) {
            console.error(error);

            setError(
                error?.response?.data?.message ??
                "Failed to create sale."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 sm:p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-sale-title"
                className="flex h-dvh w-full min-w-0 flex-col overflow-hidden bg-white shadow-xl sm:h-auto sm:max-h-[92dvh] sm:max-w-5xl sm:rounded-xl"
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4">
                    <div>
                        <h2
                            id="create-sale-title"
                            className="text-lg font-semibold text-gray-900"
                        >
                            New Sale
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Record products sold to a customer.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        aria-label="Close new sale"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 min-w-0 flex-1 flex-col"
                >
                    <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:space-y-6 sm:p-6">
                        {loadingData ? (
                            <div className="py-12 text-center text-sm text-gray-500">
                                Loading products, stock and customers...
                            </div>
                        ) : (
                            <>
                                {/* Items */}
                                <div>
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-900">
                                                Sale Items
                                            </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Select products and enter the quantity sold.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={addItem}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:w-auto"
                    >
                        <Plus size={15} />
                        Add Item
                    </button>
                </div>

                <div className="space-y-3">
                    {items.map((item) => {
                        const availableStock =
                            stockByProductId.get(
                                item.productId
                            ) ?? 0;

                        const lineTotal =
                            item.quantity *
                            item.unitPrice;

            return (
                <div
                    key={item.id}
                    className="min-w-0 rounded-lg border border-gray-200 p-3 sm:p-4"
                >
                    <div className="grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:gap-4">
                        {/* Product */}
                    <div className="col-span-2 min-w-0 lg:col-span-1">
                        
                            <label className="mb-1.5 block text-xs font-medium text-gray-700">
                                Product
                            </label>

                            <select
                                value={
                                    item.productId
                                }
                                onChange={(
                                    event
                                ) =>
                                    handleProductChange(
                                        item.id,
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none focus:border-gray-500 sm:text-sm"
                            >
                                <option value="">
                                    Select product
                                </option>

                                {products.map(
                                    (
                                        product
                                    ) => (
                                        <option
                                            key={
                                                product.id
                                            }
                                            value={
                                                product.id
                                            }
                                            disabled={
                                                (stockByProductId.get(
                                                    product.id
                                                ) ??
                                                    0) <=
                                                0
                                            }
                                        >
                                            {
                                                product.name
                                            }{" "}
                                            —{" "}
                                            {
                                                product.sku
                                            }
                                        </option>
                                    )
                                )}
                            </select>

                            {item.productId && (
                                <p className="mt-1 text-xs text-gray-500">
                                    Available:{" "}
                                    {
                                        availableStock
                                    }
                                </p>
                            )}
                        </div>

                        {/* Quantity */}
                            <div className="min-w-0">
                            <label className="mb-1.5 block text-xs font-medium text-gray-700">
                                Quantity
                            </label>

                            <input
                                type="number"
                                min="1"
                                max={
                                    availableStock ||
                                    undefined
                                }
                                value={
                                    item.quantity
                                }
                                onChange={(
                                    event
                                ) =>
                                    updateItem(
                                        item.id,
                                        {
                                            quantity:
                                                Number(
                                                    event
                                                        .target
                                                        .value
                                                ),
                                        }
                                    )
                                }
                                inputMode="numeric"
                            className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none focus:border-gray-500 sm:text-sm"
                            />
                        </div>

                        {/* Unit price */}
                    <div className="min-w-0">
                            <label className="mb-1.5 block text-xs font-medium text-gray-700">
                                Selling Price
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                value={
                                    item.unitPrice
                                }
                                onChange={(
                                    event
                                ) =>
                                    updateItem(
                                        item.id,
                                        {
                                            unitPrice:
                                                Number(
                                                    event
                                                        .target
                                                        .value
                                                ),
                                        }
                                    )
                                }
                            className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none focus:border-gray-500 sm:text-sm"
                            />
                        </div>

                        {/* Line total */}
                        <div className="min-w-0">
                            <label className="mb-1.5 block text-xs font-medium text-gray-700">
                                Total
                            </label>

                            <div className="flex min-h-11 min-w-0 items-center wrap-anywhere rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium tabular-nums text-gray-900">
                            {formatRwf(lineTotal)}
                        </div>
                        </div>

                        {/* Remove */}
                        <div className="flex items-end justify-end">
                            <button
                                type="button"
                                onClick={() =>
                                    removeItem(
                                        item.id
                                    )
                                }
                                disabled={
                                    items.length ===
                                    1
                                }
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                                title="Remove item"
                                aria-label="Remove sale item"
                            >
                                <Trash2
                                    size={
                                        17
                                    }
                                />
                            </button>
                        </div>
                    </div>
                </div>
            );
        })}
    </div>
</div>

{/* Payment */}
<div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-6">
    <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Payment Method
        </label>

        <select
            value={paymentMethod}
            onChange={(
                event
            ) => {
                const method =
                    event
                        .target
                        .value as SalePaymentMethod;

                            setPaymentMethod(
                                method
                            );

                            if (
                                method !==
                                "CREDIT"
                            ) {
                                setCustomerId(
                                    ""
                                );
                            }
                        }}
                    className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none focus:border-gray-500 sm:text-sm"
                    >
                        <option value="CASH">
                            Cash
                        </option>

                        <option value="MTN_MOMO">
                            MTN MoMo
                        </option>

                        <option value="CREDIT">
                            Credit
                        </option>
                    </select>
                </div>

                {paymentMethod ===
                    "CREDIT" && (
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Customer
                            </label>

                            <select
                                value={
                                    customerId
                                }
                                onChange={(
                                    event
                                ) =>
                                    setCustomerId(
                                        event
                                            .target
                                            .value
                                    )
                                }
                            className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none focus:border-gray-500 sm:text-sm"
                            >
                                <option value="">
                                    Select customer
                                </option>

                                {customers.map(
                                    (
                                        customer
                                    ) => (
                                        <option
                                            key={
                                                customer.id
                                            }
                                            value={
                                                customer.id
                                            }
                                        >
                                            {
                                                customer.name
                                            }{" "}
                                            —{" "}
                                            {
                                                customer.phone
                                            }
                                        </option>
                                    )
                                )}
                            </select>
                        </div>
                    )}
            </div>

            {/* Notes */}
            <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Notes
                </label>

                <textarea
                    value={notes}
                    onChange={(event) =>
                        setNotes(
                            event.target
                                .value
                        )
                    }
                    rows={3}
                    placeholder="Optional sale notes..."
                className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none focus:border-gray-500 sm:text-sm"
                />
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            
        </>
    )}
</div>

                    {/* Persistent footer */}
                <div className="shrink-0 space-y-3 border-t border-gray-200 bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">

                {!loadingData && (
                    <div className="flex flex-wrap items-center justify-between gap-2">

                        <span className="text-sm font-medium text-gray-600">
                            Sale Total
                        </span>

                        <span className="min-w-0 wrap-anywhere text-xl font-bold tabular-nums text-gray-900 sm:text-2xl">
                            {formatRwf(totalAmount)}
                        </span>

                    </div>
                )}

                <div className="grid grid-cols-2 gap-3 sm:flex sm:justify-end">

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="min-h-11 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading || loadingData}
                        className="min-h-11 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading
                            ? "Creating..."
                            : "Create Sale"}
                    </button>

                </div>

                </div>
                </form>
            </div>
        </div>
    );
}

export default CreateSaleModal;