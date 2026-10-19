
import { type FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Edit Product
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Update product details and pricing.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={submitting}
                        aria-label="Close"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-5 px-6 py-6">
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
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
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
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
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="edit-barcode" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Barcode
                                </label>
                                <input
                                    id="edit-barcode"
                                    name="barcode"
                                    value={form.barcode}
                                    onChange={handleChange}
                                    maxLength={100}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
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
                                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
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

                            <div>
                                <label htmlFor="edit-minimumStock" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Minimum Stock
                                </label>
                                <input
                                    id="edit-minimumStock"
                                    name="minimumStock"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.minimumStock}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="edit-buyingPrice" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Buying Price (RWF) *
                                </label>
                                <input
                                    id="edit-buyingPrice"
                                    name="buyingPrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.buyingPrice}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="edit-sellingPrice" className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Selling Price (RWF) *
                                </label>
                                <input
                                    id="edit-sellingPrice"
                                    name="sellingPrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.sellingPrice}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={submitting}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting || loadingCategories}
                            className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                        >
                            {submitting ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditProductModal;