import { useState } from "react";
import { UserPlus, X } from "lucide-react";

import {
    createCustomer,
    type CreateCustomerInput,
} from "../../api/customers.api";

interface AddCustomerModalProps {
    onClose: () => void;
    onCreated: () => void;
}

export default function AddCustomerModal({
    onClose,
    onCreated,
}: AddCustomerModalProps) {
    const [formData, setFormData] =
        useState<CreateCustomerInput>({
            name: "",
            phone: "",
            notes: "",
        });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (
        field: keyof CreateCustomerInput,
        value: string
    ) => {
        setFormData((current) => ({
            ...current,
            [field]: value,
        }));
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");

        const name = formData.name.trim();

        if (!name) {
            setError("Customer name is required.");
            return;
        }

        try {
            setLoading(true);

            await createCustomer({
                name,
                phone: formData.phone?.trim() || undefined,
                notes: formData.notes?.trim() || undefined,
            });

            onCreated();
        } catch (error) {
            console.error(
                "Failed to create customer:",
                error
            );

            setError(
                "Failed to create customer. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Add Customer
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Add a customer to your customer records.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div className="space-y-5 p-6">
                        {/* Error */}
                        {error && (
                            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        {/* Name */}
                        <div>
                            <label
                                htmlFor="customer-name"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Customer Name
                            </label>

                            <input
                                id="customer-name"
                                type="text"
                                value={formData.name}
                                onChange={(event) =>
                                    handleChange(
                                        "name",
                                        event.target.value
                                    )
                                }
                                placeholder="Enter customer name"
                                disabled={loading}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label
                                htmlFor="customer-phone"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Phone Number
                            </label>

                            <input
                                id="customer-phone"
                                type="tel"
                                value={formData.phone ?? ""}
                                onChange={(event) =>
                                    handleChange(
                                        "phone",
                                        event.target.value
                                    )
                                }
                                placeholder="e.g. 0781234567"
                                disabled={loading}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50"
                            />
                        </div>

                        {/* Notes */}
                        <div>
                            <label
                                htmlFor="customer-notes"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Notes
                            </label>

                            <textarea
                                id="customer-notes"
                                value={formData.notes ?? ""}
                                onChange={(event) =>
                                    handleChange(
                                        "notes",
                                        event.target.value
                                    )
                                }
                                placeholder="Optional notes about this customer"
                                rows={3}
                                disabled={loading}
                                className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <UserPlus size={17} />

                            {loading
                                ? "Creating..."
                                : "Create Customer"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}