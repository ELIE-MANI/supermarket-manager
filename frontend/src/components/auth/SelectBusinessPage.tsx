import { useState } from "react";

import {
    Building2,
    ChevronRight,
    LoaderCircle,
} from "lucide-react";

import {
    Navigate,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
    getAuthErrorMessage,
} from "../../utils/auth-error";

function SelectBusinessPage() {
    const {
        session,
        selectBusiness,
        logout,
    } = useAuth();

    const navigate = useNavigate();

    const [selectedId, setSelectedId] =
        useState<string | null>(null);

    const [isLoggingOut, setIsLoggingOut] =
        useState(false);

    const [error, setError] = useState("");

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    const handleSelect = async (
        businessId: string
    ) => {
        setError("");
        setSelectedId(businessId);

        try {
            await selectBusiness(businessId);

            navigate("/", { replace: true });
        } catch (error) {
            setError(getAuthErrorMessage(error));
        } finally {
            setSelectedId(null);
        }
    };

    const handleLogout = async () => {
        setError("");
        setIsLoggingOut(true);

        try {
            await logout();

            navigate("/login", { replace: true });
        } catch (error) {
            setError(getAuthErrorMessage(error));
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <div className="flex min-h-dvh flex-col items-center bg-gray-100 px-3 py-4 sm:px-4 sm:py-10">
            <div className="my-auto w-full min-w-0 wrap-anywhere max-w-lg rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-8">
                <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                    Select your business
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Welcome, {session.user.name}.
                    Choose the business you want to manage.
                </p>

                {error && (
                    <div
                        role="alert"
                        className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                <div className="mt-6 space-y-3">
                    {session.businesses.length === 0 && (
                        <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
                            No active businesses are assigned
                            to your account. Contact your
                            administrator.
                        </p>
                    )}

                    {session.businesses.map((business) => (
                        <button
                            key={business.id}
                            type="button"
                            disabled={
                                selectedId !== null ||
                                isLoggingOut
                            }
                            onClick={() =>
                                handleSelect(business.id)
                            }
                            className="flex w-full items-center gap-2 rounded-xl border border-gray-200 p-3 text-left sm:gap-4 sm:p-4 transition hover:border-gray-900 hover:bg-gray-50 disabled:opacity-60"
                        >
                            <div className="shrink-0 rounded-lg bg-gray-100 p-2 sm:p-3">
                                <Building2 size={22} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-gray-900">
                                    {business.name}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {business.role}
                                </p>
                            </div>

                            {selectedId === business.id ? (
                                <LoaderCircle
                                    size={20}
                                    className="shrink-0 animate-spin"
                                />
                            ) : (
                                <ChevronRight size={20} className="shrink-0" />
                            )}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    disabled={
                        isLoggingOut ||
                        selectedId !== null
                    }
                    onClick={handleLogout}
                    className="mt-6 min-h-11 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                >
                    {isLoggingOut
                        ? "Signing out..."
                        : "Sign out"}
                </button>
            </div>
        </div>
    );
}

export default SelectBusinessPage;
