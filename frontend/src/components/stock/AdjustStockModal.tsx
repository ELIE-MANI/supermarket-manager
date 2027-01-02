import {
    useEffect,
    useState,
    type FormEvent,
} from "react";
import ResponsiveModal from "../ui/ResponsiveModal";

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
    <ResponsiveModal
        open={open}
        title="Adjust Stock"
        description={`${product.productName} · ${product.sku}`}
        onClose={handleClose}
        busy={submitting}
        size="sm"
    >
        <form
            onSubmit={handleSubmit}
            className="flex min-h-0 min-w-0 flex-1 flex-col"
        >
            {/* Scrollable form content */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:space-y-5 sm:px-6 sm:py-6">

                {/* Current Stock */}
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        Current Stock
                    </p>

                    <p className="mt-1 wrap-anywhere text-xl font-bold tabular-nums text-gray-900 sm:text-2xl">
                        {product.currentStock} units
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="wrap-anywhere rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                {/* Adjustment Type */}
                <div className="min-w-0">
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
                        className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base outline-none focus:border-gray-500 disabled:bg-gray-100 sm:text-sm"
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
                <div className="min-w-0">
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
                        inputMode="numeric"
                        min="1"
                        step="1"
                        value={form.quantity}
                        onChange={handleChange}
                        placeholder="e.g. 50"
                        disabled={submitting}
                        className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 disabled:bg-gray-100 sm:text-sm"
                    />
                </div>

                {/* Notes */}
                <div className="min-w-0">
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
                        className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 disabled:bg-gray-100 sm:text-sm"
                    />
                </div>

            </div>

            {/* Fixed action footer */}
            <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-gray-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex sm:justify-end sm:px-6 sm:py-4">

                <button
                    type="button"
                    onClick={handleClose}
                    disabled={submitting}
                    className="min-h-11 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-11 rounded-lg bg-gray-900 px-3 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
                >
                    {submitting
                        ? "Saving..."
                        : "Save Adjustment"}
                </button>

            </div>

        </form>
    </ResponsiveModal>
);
}

export default AdjustStockModal;