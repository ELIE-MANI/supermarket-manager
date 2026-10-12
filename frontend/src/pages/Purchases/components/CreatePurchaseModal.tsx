import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

import {
    createPurchase,
    type PaymentMethod,
} from "../../../api/purchases.api";
import {
    getProducts,
    type Product,
} from "../../../api/products.api";
import { formatRwf } from "../../../utils/format";

interface CreatePurchaseModalProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => Promise<void> | void;
    initialProductId?: string;
    initialQuantity?: number;
}

interface PurchaseItemRow {
    id: string;
    productId: string;
    quantity: string;
    unitCost: string;
}

function CreatePurchaseModal({
    open,
    onClose,
    onCreated,
    initialProductId,
    initialQuantity,
}: CreatePurchaseModalProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [items, setItems] = useState<PurchaseItemRow[]>([
        {
            id: crypto.randomUUID(),
            productId: "",
            quantity: "1",
            unitCost: "",
        },
    ]);

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("CASH");

    const [notes, setNotes] = useState("");
    const [loadingProducts, setLoadingProducts] =
        useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

   useEffect(() => {
    if (!open) {
        return;
    }

    const loadProducts = async () => {
        try {
            setLoadingProducts(true);
            setError("");

            const data = await getProducts();
            setProducts(data);

            const selectedProduct = data.find(
                (product) => product.id === initialProductId
            );

            setItems([
                {
                    id: crypto.randomUUID(),
                    productId: selectedProduct?.id ?? "",
                    quantity: String(
                        Math.max(1, initialQuantity ?? 1)
                    ),
                    unitCost: selectedProduct
                        ? String(selectedProduct.buyingPrice)
                        : "",
                },
            ]);
        } catch (error) {
            console.error(error);
            setError("Failed to load products");
        } finally {
            setLoadingProducts(false);
        }
    };

    loadProducts();
}, [open, initialProductId, initialQuantity]);

    const totalAmount = useMemo(() => {
        return items.reduce((total, item) => {
            const quantity = Number(item.quantity);
            const unitCost = Number(item.unitCost);

            if (
                !Number.isFinite(quantity) ||
                !Number.isFinite(unitCost)
            ) {
                return total;
            }

            return total + quantity * unitCost;
        }, 0);
    }, [items]);

    const updateItem = (
        id: string,
        field: keyof PurchaseItemRow,
        value: string
    ) => {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          [field]: value,
                      }
                    : item
            )
        );
    };

    const addItem = () => {
        setItems((currentItems) => [
            ...currentItems,
            {
                id: crypto.randomUUID(),
                productId: "",
                quantity: "1",
                unitCost: "",
            },
        ]);
    };

    const removeItem = (id: string) => {
        setItems((currentItems) => {
            if (currentItems.length === 1) {
                return currentItems;
            }

            return currentItems.filter(
                (item) => item.id !== id
            );
        });
    };

    const handleProductChange = (
        itemId: string,
        productId: string
    ) => {
        const product = products.find(
            (item) => item.id === productId
        );

        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === itemId
                    ? {
                          ...item,
                          productId,
                          unitCost:
                              product?.buyingPrice !== undefined
                                  ? String(product.buyingPrice)
                                  : "",
                      }
                    : item
            )
        );
    };

    const resetForm = () => {
        setItems([
            {
                id: crypto.randomUUID(),
                productId: "",
                quantity: "1",
                unitCost: "",
            },
        ]);
        setPaymentMethod("CASH");
        setNotes("");
        setError("");
    };

    const handleClose = () => {
        if (submitting) {
            return;
        }

        resetForm();
        onClose();
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");

        for (const item of items) {
            if (!item.productId) {
                setError("Please select a product for every item.");
                return;
            }

            const quantity = Number(item.quantity);
            const unitCost = Number(item.unitCost);

            if (
                !Number.isInteger(quantity) ||
                quantity <= 0
            ) {
                setError(
                    "Quantity must be a positive whole number."
                );
                return;
            }

            if (
                !Number.isFinite(unitCost) ||
                unitCost < 0
            ) {
                setError(
                    "Unit cost must be a valid number greater than or equal to 0."
                );
                return;
            }
        }

        try {
            setSubmitting(true);

            await createPurchase({
                paymentMethod,
                items: items.map((item) => ({
                    productId: item.productId,
                    quantity: Number(item.quantity),
                    unitCost: Number(item.unitCost),
                })),
                notes: notes.trim() || undefined,
            });

            await onCreated();

            resetForm();
            onClose();
        } catch (error: any) {
            console.error(error);

            setError(
                error?.response?.data?.message ||
                    "Failed to create purchase."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            New Purchase
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Record products purchased from a supplier.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={submitting}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 p-6"
                >
                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Purchase Items
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Add every product included in this purchase.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addItem}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                <Plus size={16} />
                                Add Item
                            </button>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                            <table className="w-full min-w-175 text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">
                                            Product
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">
                                            Quantity
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">
                                            Unit Cost
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-600">
                                            Total
                                        </th>
                                        <th className="px-4 py-3"></th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {items.map((item) => {
                                        const quantity =
                                            Number(item.quantity) || 0;

                                        const unitCost =
                                            Number(item.unitCost) || 0;

                                        const itemTotal =
                                            quantity * unitCost;

                                        return (
                                            <tr key={item.id}>
                                                <td className="px-4 py-3">
                                                    <select
                                                        value={item.productId}
                                                        onChange={(event) =>
                                                            handleProductChange(
                                                                item.id,
                                                                event.target.value
                                                            )
                                                        }
                                                        disabled={
                                                            loadingProducts ||
                                                            submitting
                                                        }
                                                        className="w-full min-w-60 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500"
                                                    >
                                                        <option value="">
                                                            {loadingProducts
                                                                ? "Loading products..."
                                                                : "Select product"}
                                                        </option>

                                                        {products.map(
                                                            (product) => (
                                                                <option
                                                                    key={
                                                                        product.id
                                                                    }
                                                                    value={
                                                                        product.id
                                                                    }
                                                                >
                                                                    {product.name}{" "}
                                                                    (
                                                                    {
                                                                        product.sku
                                                                    }
                                                                    )
                                                                </option>
                                                            )
                                                        )}
                                                    </select>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        step="1"
                                                        value={
                                                            item.quantity
                                                        }
                                                        onChange={(
                                                            event
                                                        ) =>
                                                            updateItem(
                                                                item.id,
                                                                "quantity",
                                                                event.target
                                                                    .value
                                                            )
                                                        }
                                                        disabled={
                                                            submitting
                                                        }
                                                        className="w-28 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500"
                                                    />
                                                </td>

                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            item.unitCost
                                                        }
                                                        onChange={(
                                                            event
                                                        ) =>
                                                            updateItem(
                                                                item.id,
                                                                "unitCost",
                                                                event.target
                                                                    .value
                                                            )
                                                        }
                                                        disabled={
                                                            submitting
                                                        }
                                                        className="w-36 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500"
                                                    />
                                                </td>

                                                <td className="px-4 py-3 text-right font-medium text-gray-900">
                                                    {formatRwf(
                                                        itemTotal
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeItem(
                                                                item.id
                                                            )
                                                        }
                                                        disabled={
                                                            items.length ===
                                                                1 ||
                                                            submitting
                                                        }
                                                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Trash2
                                                            size={17}
                                                        />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Payment Method
                            </label>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPaymentMethod("CASH")
                                    }
                                    disabled={submitting}
                                    className={`rounded-lg border px-4 py-3 text-sm font-medium ${
                                        paymentMethod === "CASH"
                                            ? "border-gray-900 bg-gray-900 text-white"
                                            : "border-gray-300 text-gray-700 hover:bg-gray-50"
                                    }`}
                                >
                                    Cash
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPaymentMethod(
                                            "MTN_MOMO"
                                        )
                                    }
                                    disabled={submitting}
                                    className={`rounded-lg border px-4 py-3 text-sm font-medium ${
                                        paymentMethod ===
                                        "MTN_MOMO"
                                            ? "border-yellow-500 bg-yellow-400 text-gray-900"
                                            : "border-gray-300 text-gray-700 hover:bg-gray-50"
                                    }`}
                                >
                                    MTN MoMo
                                </button>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="purchase-notes"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Notes
                            </label>

                            <textarea
                                id="purchase-notes"
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                rows={3}
                                disabled={submitting}
                                placeholder="Optional purchase notes..."
                                className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-gray-50 px-5 py-4">
                        <span className="text-sm font-medium text-gray-600">
                            Purchase Total
                        </span>

                        <span className="text-xl font-bold text-gray-900">
                            {formatRwf(totalAmount)}
                        </span>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={submitting}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                submitting ||
                                loadingProducts
                            }
                            className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting
                                ? "Creating..."
                                : "Create Purchase"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreatePurchaseModal;