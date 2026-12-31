import { type FormEvent, useEffect, useState } from "react";
import ResponsiveModal from "../ui/ResponsiveModal";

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
    <ResponsiveModal
           open={open}
           title="Add Product"
           description="Add a new product to your catalog."
           onClose={handleClose}
           busy={submitting}
           size="md"
    >
                <form
                    onSubmit={handleSubmit}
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
                               className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                               />
                            </div>

                            <div className="min-w-0">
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
                               className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                               />
                            </div>

                            <div className="min-w-0">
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
                                className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="col-span-2 min-w-0 sm:col-span-1">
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
                                    inputMode="numeric"
                                    value={form.minimumStock}
                                    onChange={handleChange}
                                    className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                                />
                            </div>

                            <div className="min-w-0">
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
                                    inputMode="decimal"
                                    value={form.buyingPrice}
                                    onChange={handleChange}
                                    placeholder="0"
                                     className="block min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                               />
                            </div>

                            <div className="min-w-0">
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
                                    inputMode="decimal"
                                    value={form.sellingPrice}
                                    onChange={handleChange}
                                    placeholder="0"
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
                        {submitting ? "Creating..." : "Create Product"}
                    </button>

                </div>
                </form>
           </ResponsiveModal>
);
    
}

export default AddProductModal;