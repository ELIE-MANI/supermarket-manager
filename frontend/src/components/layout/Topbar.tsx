import { useState } from "react";

import {
    Building2,
    ChevronDown,
    LoaderCircle,
    LogOut,
    Menu,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { getAuthErrorMessage } from "../../utils/auth-error";

interface TopbarProps {
    onMenuClick: () => void;
}

function Topbar({ onMenuClick }: TopbarProps) {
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
        <header className="min-w-0 border-b border-gray-200 bg-white">

            <div className="flex min-h-16 items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-4 lg:px-6">

                {/* Mobile menu and business information */}
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">

                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open navigation menu"
                        aria-haspopup="dialog"
                        aria-controls="mobile-navigation"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 lg:hidden"
                    >
                        <Menu size={22} />
                    </button>

                    <div className="min-w-0">

                        <h2 className="truncate text-sm font-semibold text-gray-900 sm:text-lg">
                            Supermarket Manager
                        </h2>

                        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">

                            <div className="flex min-w-0 items-center gap-1.5">

                                <Building2
                                    size={14}
                                    className="shrink-0"
                                />

                                <span className="truncate">
                                    {activeBusiness?.name}
                                </span>

                            </div>

                            {businesses.length > 1 && (
                                <button
                                    type="button"
                                    disabled={isLoggingOut}
                                    onClick={() =>
                                        navigate("/select-business")
                                    }
                                    className="flex shrink-0 items-center gap-1 font-medium text-gray-700 hover:text-gray-900"
                                >
                                    Switch business
                                    <ChevronDown size={14} />
                                </button>
                            )}

                        </div>
                    </div>
                </div>

                {/* User information and logout */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-4">

                    <div className="flex items-center gap-3">

                        <div
                            title={user.name}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white sm:h-10 sm:w-10 sm:text-sm"
                        >
                            {initials}
                        </div>

                        <div className="hidden lg:block">

                            <p className="max-w-40 truncate text-sm font-medium text-gray-900">
                                {user.name}
                            </p>

                            <p className="text-xs text-gray-500">
                                {role}
                            </p>

                        </div>
                    </div>

                    <div className="hidden h-8 w-px bg-gray-200 sm:block" />

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        aria-label={
                            isLoggingOut
                                ? "Signing out"
                                : "Sign out"
                        }
                        title="Sign out"
                        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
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
                    className="border-t border-red-100 bg-red-50 px-3 py-3 text-sm text-red-700 sm:px-6"
                >
                    {error}
                </div>
            )}
        </header>
    );
}

export default Topbar;