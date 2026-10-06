import {
    useEffect,
    useState,
    type FormEvent,
} from "react";
import { X } from "lucide-react";

import {
    createStockAdjustment,
    type StockItem,
} from "../../api/stock.api";

interface AdjustStockModalProps {
    open: boolean;
    product: StockItem | null;
    onClose: () => void;
    onAdjusted: () => void;
}

type AdjustmentType = "ADJUSTMENT_IN" | "ADJUSTMENT_OUT";

interface StockForm {
    type: AdjustmentType;
    quantity: string;
    notes: string;
}

const initialForm: StockForm = {
    type: "ADJUSTMENT_IN",
    quantity: "",
    notes: "",
};

function AdjustStockModal({
    open,
    product,
    onClose,
    onAdjusted,
}: AdjustStockModalProps) {
    const [form, setForm] = useState<StockForm>(initialForm);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setForm(initialForm);
            setError("");
        }
    }, [open, product]);

    if (!open || !product) {
            return null;
    }

    function handleChange(
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");

        if (!product) {
            setError("Product details are unavailable.");
            return;
        }

        const quantity = Number(form.quantity);

        if (
            form.quantity === "" ||
            Number.isNaN(quantity) ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            setError("Quantity must be a positive whole number.");
            return;
        }

        if (
            form.type === "ADJUSTMENT_OUT" &&
            quantity > product.currentStock
        ) {
            setError(
                `You cannot remove more than the current stock of ${product.currentStock} units.`
            );
            return;
        }

        try {
            setSubmitting(true);

            await createStockAdjustment({
                productId: product.productId,
                type: form.type,
                quantity,
                notes: form.notes.trim() || undefined,
            });

            onAdjusted();
            onClose();
        } catch (error: any) {
            console.error(error);

            const message =
                error?.response?.data?.message ||
                "Failed to adjust stock.";

            setError(message);
        } finally {
            setSubmitting(false);
        }
    }

    function handleClose() {
        if (submitting) {
            return;
        }

        setForm(initialForm);
        setError("");
        onClose();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Adjust Stock
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {product.productName} · {product.sku}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={submitting}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-5 px-6 py-6">
                        {/* Current Stock */}
                        <div className="rounded-lg bg-gray-50 px-4 py-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                Current Stock
                            </p>

                            <p className="mt-1 text-2xl font-bold text-gray-900">
                                {product.currentStock} units
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        {/* Adjustment Type */}
                        <div>
                            <label
                                htmlFor="type"
                                className="mb-1.5 block text-sm font-medium text-gray-700"
                            >
                                Adjustment Type
                            </label>

                            <select
                                id="type"
                                name="type"
                                value={form.type}
                                onChange={handleChange}
                                disabled={submitting}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                            >
                                <option value="ADJUSTMENT_IN">
                                    Add Stock
                                </option>

                                <option value="ADJUSTMENT_OUT">
                                    Remove Stock
                                </option>
                            </select>
                        </div>

                        {/* Quantity */}
                        <div>
                            <label
                                htmlFor="quantity"
                                className="mb-1.5 block text-sm font-medium text-gray-700"
                            >
                                Quantity
                            </label>

                            <input
                                id="quantity"
                                name="quantity"
                                type="number"
                                min="1"
                                step="1"
                                value={form.quantity}
                                onChange={handleChange}
                                placeholder="e.g. 50"
                                disabled={submitting}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                            />
                        </div>

                        {/* Notes */}
                        <div>
                            <label
                                htmlFor="notes"
                                className="mb-1.5 block text-sm font-medium text-gray-700"
                            >
                                Notes
                            </label>

                            <textarea
                                id="notes"
                                name="notes"
                                rows={3}
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="e.g. Initial stock"
                                disabled={submitting}
                                className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={submitting}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting
                                ? "Saving..."
                                : "Save Adjustment"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AdjustStockModal;