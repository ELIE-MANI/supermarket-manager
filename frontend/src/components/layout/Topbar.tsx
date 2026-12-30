import { useState } from "react";

import {
    Building2,
    ChevronDown,
    LoaderCircle,
    LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
    getAuthErrorMessage,
} from "../../utils/auth-error";

function Topbar() {
    const { session, logout } = useAuth();

    const navigate = useNavigate();

    const [isLoggingOut, setIsLoggingOut] =
        useState(false);

    const [error, setError] = useState("");

    if (!session) {
        return null;
    }

    const { user, activeBusiness, businesses } =
        session;

    const initials = user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((name) => name.charAt(0).toUpperCase())
        .join("");

    const role = activeBusiness?.role
        ? activeBusiness.role.charAt(0) +
          activeBusiness.role.slice(1).toLowerCase()
        : "User";

    const handleLogout = async () => {
        setError("");
        setIsLoggingOut(true);

        try {
            await logout();

            navigate("/login", {
                replace: true,
            });
        } catch (error) {
            setError(
                getAuthErrorMessage(
                    error,
                    "Unable to sign out. Please try again."
                )
            );
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <header className="border-b border-gray-200 bg-white">
            <div className="flex min-h-16 flex-wrap items-center justify-between gap-4 px-6 py-3">

                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Supermarket Manager
                    </h2>

                    <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <Building2 size={14} />

                        <span>
                            {activeBusiness?.name}
                        </span>

                        {businesses.length > 1 && (
                            <button
                                type="button"
                                disabled={isLoggingOut}
                                onClick={() =>
                                    navigate(
                                        "/select-business"
                                    )
                                }
                                className="flex items-center gap-1 font-medium text-gray-700 hover:text-gray-900"
                            >
                                Switch business
                                <ChevronDown size={14} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4">

                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white">
                            {initials}
                        </div>

                        <div className="hidden sm:block">
                            <p className="text-sm font-medium text-gray-900">
                                {user.name}
                            </p>

                            <p className="text-xs text-gray-500">
                                {role}
                            </p>
                        </div>
                    </div>

                    <div className="h-8 w-px bg-gray-200" />

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isLoggingOut ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <LogOut size={17} />
                        )}

                        <span className="hidden sm:inline">
                            {isLoggingOut
                                ? "Signing out..."
                                : "Sign out"}
                        </span>
                    </button>
                </div>
            </div>

            {error && (
                <div
                    role="alert"
                    className="border-t border-red-100 bg-red-50 px-6 py-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}
        </header>
    );
}

export default Topbar;