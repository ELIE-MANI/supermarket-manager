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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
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
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="max-h-[calc(90vh-73px)] overflow-y-auto"
                >
                    <div className="space-y-6 p-6">
                        {loadingData ? (
                            <div className="py-12 text-center text-sm text-gray-500">
                                Loading products, stock and customers...
                            </div>
                        ) : (
                            <>
                                {/* Items */}
                                <div>
                                    <div className="mb-3 flex items-center justify-between">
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
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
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
                                                    className="rounded-lg border border-gray-200 p-4"
                                                >
                                                    <div className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                                                        {/* Product */}
                                                        <div>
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
                                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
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
                                                        <div>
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
                                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
                                                            />
                                                        </div>

                                                        {/* Unit price */}
                                                        <div>
                                                            <label className="mb-1.5 block text-xs font-medium text-gray-700">
                                                                Selling Price
                                                            </label>

                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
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
                                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
                                                            />
                                                        </div>

                                                        {/* Line total */}
                                                        <div>
                                                            <label className="mb-1.5 block text-xs font-medium text-gray-700">
                                                                Total
                                                            </label>

                                                            <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-900">
                                                                {formatRwf(
                                                                    lineTotal
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Remove */}
                                                        <div className="flex items-end">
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
                                                                className="rounded-lg border border-gray-300 p-2 text-gray-500 hover:bg-gray-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                                                                title="Remove item"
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
                                <div className="grid gap-6 lg:grid-cols-2">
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
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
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
                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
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
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
                                    />
                                </div>

                                {/* Error */}
                                {error && (
                                    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                        {error}
                                    </div>
                                )}

                                {/* Total */}
                                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                                    <span className="text-sm font-medium text-gray-600">
                                        Sale Total
                                    </span>

                                    <span className="text-xl font-bold text-gray-900">
                                        {formatRwf(
                                            totalAmount
                                        )}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={loading}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                loadingData
                            }
                            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? "Creating..."
                                : "Create Sale"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateSaleModal;