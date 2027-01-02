import { useState } from "react";
import { UserPlus } from "lucide-react";
import ResponsiveModal from "../../components/ui/ResponsiveModal";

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
        <ResponsiveModal
            open
            title="Add Customer"
            description="Add a customer to your customer records."
            size="sm"
            onClose={onClose}
            busy={loading}
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:space-y-5 sm:p-6">
                    {/* Error */}
                    {error && (
                        <div role="alert" className="wrap-anywhere rounded-lg bg-red-50 p-3 text-sm text-red-700">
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
                            className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base sm:text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50"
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
                            inputMode="tel"
                            value={formData.phone ?? ""}
                            onChange={(event) =>
                                handleChange(
                                    "phone",
                                    event.target.value
                                )
                            }
                            placeholder="e.g. 0781234567"
                            disabled={loading}
                            className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base sm:text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50"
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
                            className="min-h-11 w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-base sm:text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-50"
                        />
                    </div>
                </div>

                <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="min-h-11 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <UserPlus size={17} />

                        {loading
                            ? "Creating..."
                            : "Create Customer"}
                    </button>
                </footer>
            </form>
        </ResponsiveModal>
    );
}
