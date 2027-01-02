import { useState } from "react";

import type { FormEvent } from "react";

import {
    Eye,
    EyeOff,
    LoaderCircle,
    ShieldCheck,
    Store,
} from "lucide-react";

import {
    Navigate,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
    getAuthErrorMessage,
} from "../../utils/auth-error";

function LoginPage() {
    const { login, isAuthenticated } = useAuth();

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");
        setIsSubmitting(true);

        try {
            await login({
                email: email.trim(),
                password,
            });

            setPassword("");

            navigate("/verify-otp");
        } catch (error) {
            setError(
                getAuthErrorMessage(
                    error,
                    "Unable to sign in."
                )
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-dvh flex-col items-center bg-gray-100 px-3 py-4 sm:px-4 sm:py-10">
            <div className="my-auto w-full min-w-0 wrap-anywhere max-w-md">
                <div className="mb-5 text-center sm:mb-8">
                    <div className="mx-auto mb-3 flex size-12 sm:mb-4 sm:size-14 items-center justify-center rounded-xl bg-gray-900 text-white">
                        <Store size={28} />
                    </div>

                    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                        Supermarket Manager
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your business with confidence.
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-8">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Welcome back
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Sign in to access your business dashboard.
                    </p>

                    {error && (
                        <div
                            role="alert"
                            className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="mt-5 space-y-4 sm:mt-6 sm:space-y-5"
                    >
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                inputMode="email"
                                autoCapitalize="none"
                                spellCheck={false}
                                autoComplete="username"
                                required
                                maxLength={255}
                                value={email}
                                disabled={isSubmitting}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="you@example.com"
                                className="min-h-11 w-full min-w-0 scroll-my-4 rounded-lg border border-gray-300 px-3 py-2.5 sm:px-4 sm:py-3 text-base outline-none sm:text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    autoComplete="current-password"
                                    required
                                    maxLength={1024}
                                    value={password}
                                    disabled={isSubmitting}
                                    onChange={(event) =>
                                        setPassword(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter your password"
                                    className="min-h-11 w-full min-w-0 scroll-my-4 rounded-lg border border-gray-300 px-3 py-2.5 pr-12 sm:pl-4 sm:py-3 text-base outline-none sm:text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-lg text-gray-500 focus-visible:ring-2 focus-visible:ring-gray-900"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting && (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            )}

                            {isSubmitting
                                ? "Signing in..."
                                : "Sign in"}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                        <ShieldCheck size={16} />

                        Protected by email verification
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-gray-500">
                    Supermarket Manager · Secure business management
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
