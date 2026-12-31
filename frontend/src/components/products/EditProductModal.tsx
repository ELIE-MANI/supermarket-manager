
import { type FormEvent, useEffect, useState } from "react";
import ResponsiveModal from "../ui/ResponsiveModal";

import {
    updateProduct,
    type Product,
    type UpdateProductInput,
} from "../../api/products.api";
import {
    getCategories,
    type Category,
} from "../../api/categories.api";

interface EditProductModalProps {
    open: boolean;
    product: Product | null;
    onClose: () => void;
    onUpdated: () => void;
}

interface ProductForm {
    name: string;
    sku: string;
    barcode: string;
    buyingPrice: string;
    sellingPrice: string;
    minimumStock: string;
    categoryId: string;
}

const emptyForm: ProductForm = {
    name: "",
    sku: "",
    barcode: "",
    buyingPrice: "",
    sellingPrice: "",
    minimumStock: "5",
    categoryId: "",
};

function EditProductModal({
    open,
    product,
    onClose,
    onUpdated,
}: EditProductModalProps) {
    const [form, setForm] = useState<ProductForm>(emptyForm);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !product) {
            return;
        }

        setForm({
            name: product.name,
            sku: product.sku,
            barcode: product.barcode ?? "",
            buyingPrice: String(product.buyingPrice),
            sellingPrice: String(product.sellingPrice),
            minimumStock: String(product.minimumStock),
            categoryId: product.categoryId,
        });

        setError("");

        async function loadCategories() {
            try {
                setLoadingCategories(true);

                const data = await getCategories();
                setCategories(data);
            } catch (error) {
                console.error(error);
                setError("Failed to load categories.");
            } finally {
                setLoadingCategories(false);
            }
        }

        void loadCategories();
    }, [open, product]);

    if (!open || !product) {
        return null;
    }

    function handleChange(
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (!form.name.trim()) {
            setError("Product name is required.");
            return;
        }

        if (!form.sku.trim()) {
            setError("SKU is required.");
            return;
        }

        if (!form.categoryId) {
            setError("Category is required.");
            return;
        }

        const buyingPrice = Number(form.buyingPrice);
        const sellingPrice = Number(form.sellingPrice);
        const minimumStock = Number(form.minimumStock);

        if (
            form.buyingPrice.trim() === "" ||
            !Number.isFinite(buyingPrice) ||
            buyingPrice < 0
        ) {
            setError("Buying price must be a non-negative number.");
            return;
        }

        if (
            form.sellingPrice.trim() === "" ||
            !Number.isFinite(sellingPrice) ||
            sellingPrice < 0
        ) {
            setError("Selling price must be a non-negative number.");
            return;
        }

        if (
            form.minimumStock.trim() === "" ||
            !Number.isInteger(minimumStock) ||
            minimumStock < 0
        ) {
            setError("Minimum stock must be a non-negative integer.");
            return;
        }

        const input: UpdateProductInput = {
            name: form.name.trim(),
            sku: form.sku.trim(),
            barcode: form.barcode.trim() || null,
            buyingPrice,
            sellingPrice,
            minimumStock,
            categoryId: form.categoryId,
        };

        try {
            setSubmitting(true);

            await updateProduct(product!.id, input);

            onUpdated();
            onClose();
        } catch (error: unknown) {
            console.error(error);

            const apiError = error as {
                response?: { data?: { message?: string } };
            };

            setError(
                apiError.response?.data?.message ??
                    "Failed to update product."
            );
        } finally {
            setSubmitting(false);
        }
    }

    function handleClose() {
        if (submitting) {
            return;
        }

        setError("");
        onClose();
    }

   return (
    <ResponsiveModal
        open={open}
        title="Edit Product"
        description="Update product details and pricing."
        onClose={handleClose}
        busy={submitting}
        size="md"
    >

                <form onSubmit={handleSubmit}
                className="flex min-h-0 min-w-0 flex-1 flex-col"
                >
                    <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-5">
                            <div className="col-span-2 min-w-0">
                                <label htmlFor="edit-name" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Product Name *
                                </label>
                                <input
                                    id="edit-name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    maxLength={150}
                                className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="min-w-0">
                                <label htmlFor="edit-sku" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    SKU *
                                </label>
                                <input
                                    id="edit-sku"
                                    name="sku"
                                    value={form.sku}
                                    onChange={handleChange}
                                    required
                                    maxLength={50}
                               className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="min-w-0">
                                <label htmlFor="edit-barcode" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Barcode
                                </label>
                                <input
                                    id="edit-barcode"
                                    name="barcode"
                                    value={form.barcode}
                                    onChange={handleChange}
                                    maxLength={100}
                                    className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="col-span-2 min-w-0 sm:col-span-1">
                                <label htmlFor="edit-categoryId" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Category *
                                </label>
                                <select
                                    id="edit-categoryId"
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleChange}
                                    disabled={loadingCategories}
                                    required
                                className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base outline-none focus:border-gray-500 disabled:bg-gray-100 sm:text-sm"
                                >
                                    <option value="">
                                        {loadingCategories
                                            ? "Loading categories..."
                                            : "Select category"}
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-span-2 min-w-0 sm:col-span-1">
                                <label htmlFor="edit-minimumStock" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Minimum Stock
                                </label>
                                <input
                                    id="edit-minimumStock"
                                    name="minimumStock"
                                    type="number"
                                    min="0"
                                    step="1"
                                    inputMode="numeric"
                                    value={form.minimumStock}
                                    onChange={handleChange}
                                    required
                                    className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="min-w-0">
                                <label htmlFor="edit-buyingPrice" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Buying Price (RWF) *
                                </label>
                                <input
                                    id="edit-buyingPrice"
                                    name="buyingPrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    inputMode="decimal"
                                    value={form.buyingPrice}
                                    onChange={handleChange}
                                    required
                                    className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="min-w-0">
                                <label htmlFor="edit-sellingPrice" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Selling Price (RWF) *
                                </label>
                                <input
                                    id="edit-sellingPrice"
                                    name="sellingPrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    inputMode="decimal"
                                    value={form.sellingPrice}
                                    onChange={handleChange}
                                    required
                                    className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>
                        </div>
                    </div>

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
                    disabled={submitting || loadingCategories}
                    className="min-h-11 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting ? "Saving..." : "Save Changes"}
                </button>

            </div>
                </form>
            </ResponsiveModal>
);
}

export default EditProductModal;