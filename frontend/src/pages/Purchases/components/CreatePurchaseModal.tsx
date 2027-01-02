import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import {
    createPurchase,
    type PaymentMethod,
} from "../../../api/purchases.api";
import {
    getProducts,
    type Product,
} from "../../../api/products.api";
import ResponsiveModal from "../../../components/ui/ResponsiveModal";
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

    const inputClass = "mt-1 min-h-11 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base font-normal outline-none focus:border-gray-500 sm:text-sm";

    return (
        <ResponsiveModal
            open={open}
            title="New Purchase"
            description="Record products purchased from a supplier."
            onClose={handleClose}
            busy={submitting}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
                    <section className="space-y-3">
                        <h3 className="text-sm font-semibold text-gray-900">Purchase Items</h3>
                        {items.map((item, index) => {
                            const quantity = Number(item.quantity) || 0;
                            const unitCost = Number(item.unitCost) || 0;
                            const itemTotal = quantity * unitCost;
                            const selectedProduct = products.find((product) => product.id === item.productId);

                            return (
                                <div
                                    key={item.id}
                                    role="group"
                                    aria-label={`Purchase item ${index + 1}`}
                                    className="grid min-w-0 grid-cols-2 items-start gap-3 rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 lg:grid-cols-[2fr_1fr_1.2fr_1.2fr_auto]"
                                >
                                    <div className="col-span-2 min-w-0 lg:col-span-1">
                                        <label>
                                            Product
                                            <select
                                                value={item.productId}
                                                onChange={(event) => handleProductChange(item.id, event.target.value)}
                                                disabled={loadingProducts || submitting}
                                                className={inputClass}
                                            >
                                                <option value="">
                                                    {loadingProducts ? "Loading products..." : "Select product"}
                                                </option>
                                                {products.map((product) => (
                                                    <option key={product.id} value={product.id}>
                                                        {product.name} ({product.sku})
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        {selectedProduct && (
                                            <p className="mt-1 wrap-anywhere text-xs font-normal text-gray-600">
                                                {selectedProduct.name} ({selectedProduct.sku})
                                            </p>
                                        )}
                                    </div>
                                    <label className="min-w-0">
                                        Quantity
                                        <input
                                            type="number"
                                            inputMode="numeric"
                                            min="1"
                                            step="1"
                                            value={item.quantity}
                                            onChange={(event) => updateItem(item.id, "quantity", event.target.value)}
                                            disabled={submitting}
                                            className={inputClass}
                                        />
                                    </label>
                                    <label className="min-w-0">
                                        Unit Cost
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            step="0.01"
                                            value={item.unitCost}
                                            onChange={(event) => updateItem(item.id, "unitCost", event.target.value)}
                                            disabled={submitting}
                                            className={inputClass}
                                        />
                                    </label>
                                    <div className="col-span-2 flex min-w-0 items-center justify-between gap-2 lg:contents">
                                        <div className="min-w-0 lg:text-right">
                                            Total
                                            <p className="mt-1 wrap-anywhere font-semibold tabular-nums text-gray-900 lg:py-3">
                                                {formatRwf(itemTotal)}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            aria-label={`Remove item ${index + 1}`}
                                            onClick={() => removeItem(item.id)}
                                            disabled={items.length === 1 || submitting}
                                            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 lg:mt-6"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        <button
                            type="button"
                            onClick={addItem}
                            disabled={loadingProducts || submitting}
                            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
                        >
                            <Plus size={16} />
                            Add Item
                        </button>
                    </section>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Payment Method
                            </label>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    aria-pressed={paymentMethod === "CASH"}
                                    onClick={() =>
                                        setPaymentMethod("CASH")
                                    }
                                    disabled={submitting}
                                    className={`rounded-lg border px-2 py-3 text-sm font-medium ${
                                        paymentMethod === "CASH"
                                            ? "border-gray-900 bg-gray-900 text-white"
                                            : "border-gray-300 text-gray-700 hover:bg-gray-50"
                                    }`}
                                >
                                    Cash
                                </button>

                                <button
                                    type="button"
                                    aria-pressed={paymentMethod === "MTN_MOMO"}
                                    onClick={() =>
                                        setPaymentMethod(
                                            "MTN_MOMO"
                                        )
                                    }
                                    disabled={submitting}
                                    className={`rounded-lg border px-2 py-3 text-sm font-medium ${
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
                                className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-base sm:text-sm outline-none focus:border-gray-500"
                            />
                        </div>
                    </div>
                </div>

                <footer className="shrink-0 space-y-2 border-t border-gray-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
                    {error && (
                        <div role="alert" className="max-h-[15dvh] overflow-y-auto wrap-anywhere rounded-lg bg-red-50 p-2 text-sm text-red-700">
                            {error}
                        </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-x-3">
                        <span className="text-sm font-medium text-gray-600">Purchase Total</span>
                        <output className="wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl">
                            {formatRwf(totalAmount)}
                        </output>
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={submitting}
                            className="min-h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || loadingProducts}
                            className="min-h-11 rounded-lg bg-gray-900 px-5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                        >
                            {submitting ? "Creating..." : "Create Purchase"}
                        </button>
                    </div>
                </footer>
            </form>
        </ResponsiveModal>
    );
}

export default CreatePurchaseModal;
