import { type FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";

import {
    createProduct,
    type CreateProductInput,
} from "../../api/products.api";
import { 
    getCategories,
    type Category,
} from "../../api/categories.api";

interface AddProductModalProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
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

const initialForm: ProductForm = {
    name: "",
    sku: "",
    barcode: "",
    buyingPrice: "",
    sellingPrice: "",
    minimumStock: "5",
    categoryId: "",
};

function AddProductModal({
    open,
    onClose,
    onCreated,
}: AddProductModalProps) {
    const [form, setForm] = useState<ProductForm>(initialForm);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) {
            return;
        }

        async function loadCategories() {
            try {
                setLoadingCategories(true);
                setError("");

                const data = await getCategories();
                setCategories(data);
            } catch (error) {
                console.error(error);
                setError("Failed to load categories.");
            } finally {
                setLoadingCategories(false);
            }
        }

        loadCategories();
    }, [open]);

    if (!open) {
        return null;
    }

    function handleChange(
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement
        >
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
            form.buyingPrice === "" ||
            Number.isNaN(buyingPrice) ||
            buyingPrice < 0
        ) {
            setError("Buying price must be a non-negative number.");
            return;
        }

        if (
            form.sellingPrice === "" ||
            Number.isNaN(sellingPrice) ||
            sellingPrice < 0
        ) {
            setError("Selling price must be a non-negative number.");
            return;
        }

        if (
            form.minimumStock === "" ||
            Number.isNaN(minimumStock) ||
            minimumStock < 0
        ) {
            setError("Minimum stock must be a non-negative number.");
            return;
        }

        const input: CreateProductInput = {
            name: form.name.trim(),
            sku: form.sku.trim(),
            buyingPrice,
            sellingPrice,
            minimumStock,
            categoryId: form.categoryId,
        };

        if (form.barcode.trim()) {
            input.barcode = form.barcode.trim();
        }

        try {
            setSubmitting(true);

            await createProduct(input);

            setForm(initialForm);
            onCreated();
            onClose();
        } catch (error: any) {
            console.error(error);

            const message =
                error?.response?.data?.message ||
                "Failed to create product.";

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
            <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Add Product
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Add a new product to your catalog.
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
                        {error && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="name"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Product Name *
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Fanta 500ml"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="sku"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    SKU *
                                </label>
                                <input
                                    id="sku"
                                    name="sku"
                                    type="text"
                                    value={form.sku}
                                    onChange={handleChange}
                                    placeholder="e.g. FANTA-500"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="barcode"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Barcode
                                </label>
                                <input
                                    id="barcode"
                                    name="barcode"
                                    type="text"
                                    value={form.barcode}
                                    onChange={handleChange}
                                    placeholder="Optional"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="categoryId"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Category *
                                </label>
                                <select
                                    id="categoryId"
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleChange}
                                    disabled={loadingCategories}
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
                                <label
                                    htmlFor="minimumStock"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Minimum Stock
                                </label>
                                <input
                                    id="minimumStock"
                                    name="minimumStock"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.minimumStock}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="buyingPrice"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Buying Price (RWF) *
                                </label>
                                <input
                                    id="buyingPrice"
                                    name="buyingPrice"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.buyingPrice}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="sellingPrice"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Selling Price (RWF) *
                                </label>
                                <input
                                    id="sellingPrice"
                                    name="sellingPrice"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.sellingPrice}
                                    onChange={handleChange}
                                    placeholder="0"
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
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? "Creating..." : "Create Product"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddProductModal;