
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Tags, Trash2, } from "lucide-react";
import {
    MobileRecord,
    RecordField,
} from "../../components/ui/MobileRecord";

import ResponsiveModal from "../../components/ui/ResponsiveModal";

import {
    createCategory,
    deleteCategory,
    getCategories,
    updateCategory,
    type Category,
} from "../../api/categories.api";
import Card from "../../components/ui/Card";

function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const loadCategories = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getCategories();
            setCategories(data);
        } catch (error) {
            console.error(error);
            setError("Failed to load categories.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadCategories();
    }, [loadCategories]);

    const filteredCategories = categories.filter((category) => {
        const query = search.trim().toLowerCase();

        return (
            category.name.toLowerCase().includes(query) ||
            (category.description ?? "").toLowerCase().includes(query)
        );
    });

    function openCreateModal() {
        setEditingCategory(null);
        setName("");
        setDescription("");
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEditModal(category: Category) {
        setEditingCategory(category);
        setName(category.name);
        setDescription(category.description ?? "");
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function closeModal() {
        if (submitting) return;

        setModalOpen(false);
        setEditingCategory(null);
        setName("");
        setDescription("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) {
            setError("Category name is required.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const input = {
                name: trimmedName,
                description: description.trim() || undefined,
            };

            if (editingCategory) {
                await updateCategory(editingCategory.id, input);
                setSuccess("Category updated successfully.");
            } else {
                await createCategory(input);
                setSuccess("Category created successfully.");
            }

            setModalOpen(false);
            setEditingCategory(null);
            setName("");
            setDescription("");

            await loadCategories();
        } catch (error: any) {
            console.error(error);

            setError(
                error?.response?.data?.message ??
                    "Failed to save category."
            );
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(category: Category) {
        const confirmed = window.confirm(
            `Delete the category "${category.name}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deleteCategory(category.id);
            setSuccess(`Category "${category.name}" deleted successfully.`);
            await loadCategories();
        } catch (error: any) {
            console.error(error);

            setError(
                error?.response?.data?.message ??
                    "Failed to delete category."
            );
        }
    }

    return (
        <div className="min-w-0 space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                        Categories
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Organize your products into manageable categories.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 sm:w-auto"
                >
                    <Plus size={18} />
                    Add Category
                </button>
            </div>

            {error && !modalOpen && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            <Card>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            All Categories
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {categories.length}{" "}
                            {categories.length === 1 ? "category" : "categories"}{" "}
                            in your catalog.
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-sm">
                        <Search
                            size={18}
                            aria-label="Search categories"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search categories..."
                           className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-base outline-none focus:border-gray-500 sm:text-sm"
                       />
                    </div>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-sm text-gray-500">
                        Loading categories...
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="py-12 text-center">
                        <Tags size={32} className="mx-auto text-gray-400" />
                        <p className="mt-3 text-sm text-gray-500">
                            {search.trim()
                                ? "No categories match your search."
                                : "No categories found. Create your first category."}
                        </p>
                    </div>
          
                     ) : (
    <>
        {/* Mobile category cards */}
        <div className="mt-4 space-y-3 md:hidden">

            {filteredCategories.map((category) => (
                <MobileRecord key={category.id}>

                    <div className="flex min-w-0 items-start gap-3">

                        <div className="shrink-0 rounded-lg bg-gray-100 p-2.5">
                            <Tags
                                size={20}
                                className="text-gray-600"
                            />
                        </div>

                        <div className="min-w-0 flex-1">

                            <h3 className="wrap-anywhere text-sm font-semibold text-gray-900">
                                {category.name}
                            </h3>

                            <p className="mt-1 wrap-anywhere text-sm text-gray-500">
                                {category.description ||
                                    "No description"}
                            </p>

                        </div>

                    </div>

                    <dl className="mt-3 border-t border-gray-100 pt-3">
                        <RecordField
                            label="Created"
                            value={new Date(
                                category.createdAt
                            ).toLocaleDateString()}
                        />
                    </dl>

                    <div className="mt-3 grid grid-cols-2 gap-2">

                        <button
                            type="button"
                            onClick={() =>
                                openEditModal(category)
                            }
                            aria-label={`Edit ${category.name}`}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <Pencil size={15} />
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                void handleDelete(category)
                            }
                            aria-label={`Delete ${category.name}`}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                            <Trash2 size={15} />
                            Delete
                        </button>

                    </div>

                </MobileRecord>
            ))}

        </div>

        {/* Tablet and desktop table */}
        <div className="mt-5 hidden min-w-0 overflow-x-auto md:block">
                        <table className="w-full min-w-150 text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                                    <th className="px-3 py-3 font-medium">Name</th>
                                    <th className="px-3 py-3 font-medium">Description</th>
                                    <th className="px-3 py-3 font-medium">Created</th>
                                    <th className="px-3 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.map((category) => (
                                    <tr
                                        key={category.id}
                                        className="border-b border-gray-100 last:border-0"
                                    >
                                        <td className="px-3 py-4 font-medium text-gray-900">
                                            {category.name}
                                        </td>

                                        <td className="px-3 py-4 text-gray-600">
                                            {category.description || "—"}
                                        </td>

                                        <td className="px-3 py-4 text-gray-600">
                                            {new Date(category.createdAt).toLocaleDateString()}
                                        </td>

                                        <td className="px-3 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(category)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                                >
                                                    <Pencil size={14} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => void handleDelete(category)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 size={14} />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                             </table>
                    </div>
                    </>
                )}
            </Card>

          <ResponsiveModal
    open={modalOpen}
    title={
        editingCategory
            ? "Edit Category"
            : "Add Category"
    }
    description={
        editingCategory
            ? "Update the category details."
            : "Create a category for your products."
    }
    onClose={closeModal}
    busy={submitting}
    size="sm"
>
    <form
        onSubmit={handleSubmit}
        className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
        <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">

            {error && modalOpen && (
                <div
                    role="alert"
                    className="wrap-anywhere rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            <div className="min-w-0">

                <label
                    htmlFor="categoryName"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                    Category Name *
                </label>

                <input
                    id="categoryName"
                    value={name}
                    onChange={(event) =>
                        setName(event.target.value)
                    }
                    maxLength={100}
                    required
                    placeholder="e.g. Drinks"
                    className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                />

            </div>

            <div className="min-w-0">

                <label
                    htmlFor="categoryDescription"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                    Description
                </label>

                <textarea
                    id="categoryDescription"
                    value={description}
                    onChange={(event) =>
                        setDescription(event.target.value)
                    }
                    rows={4}
                    placeholder="Optional description"
                    className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-gray-500 sm:text-sm"
                />

            </div>

        </div>

        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-gray-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex sm:justify-end sm:px-6 sm:py-4">

            <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                className="min-h-11 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
                Cancel
            </button>

            <button
                type="submit"
                disabled={submitting}
                className="min-h-11 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {submitting
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
            </button>

        </div>
    </form>
</ResponsiveModal>
        </div>
    );
}

export default CategoriesPage;