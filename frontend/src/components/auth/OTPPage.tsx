import {
    useEffect,
    useState,
} from "react";

import type { FormEvent } from "react";

import {
    ArrowLeft,
    LoaderCircle,
    MailCheck,
} from "lucide-react";

import {
    Navigate,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
    getAuthErrorMessage,
} from "../../utils/auth-error";

function OTPPage() {
    const {
        challenge,
        verifyOTP,
        resendOTP,
        cancelChallenge,
        isAuthenticated,
    } = useAuth();

    const navigate = useNavigate();

    const [otp, setOTP] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [isResending, setIsResending] =
        useState(false);

    const [expiryTime, setExpiryTime] = useState(
        () => Date.now() +
            (challenge?.expiresIn ?? 0) * 1000
    );

    const [resendTime, setResendTime] = useState(
        () => Date.now() +
            (challenge?.resendAfter ?? 0) * 1000
    );

    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(timer);
    }, []);

    const expiresIn = Math.max(
        0,
        Math.ceil((expiryTime - now) / 1000)
    );

    const resendAfter = Math.max(
        0,
        Math.ceil((resendTime - now) / 1000)
    );

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (!challenge) {
        return <Navigate to="/login" replace />;
    }

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");
        setMessage("");
        setIsSubmitting(true);

        try {
            await verifyOTP(otp);

            navigate("/", { replace: true });
        } catch (error) {
            setError(
                getAuthErrorMessage(
                    error,
                    "Verification failed."
                )
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        setError("");
        setMessage("");
        setIsResending(true);

        try {
            const response = await resendOTP();

            setOTP("");

            setExpiryTime(
                Date.now() + response.expiresIn * 1000
            );

            setResendTime(
                Date.now() + response.resendAfter * 1000
            );

            setNow(Date.now());

            setMessage(response.message);
        } catch (error) {
            setError(
                getAuthErrorMessage(
                    error,
                    "Unable to resend verification code."
                )
            );
        } finally {
            setIsResending(false);
        }
    };

    const minutes = Math.floor(expiresIn / 60)
        .toString()
        .padStart(2, "0");

    const seconds = (expiresIn % 60)
        .toString()
        .padStart(2, "0");

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                <div className="text-center">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-900">
                        <MailCheck size={28} />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Verify your identity
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-gray-500">
                        Enter the six-digit verification code
                        sent to your email address.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                {message && (
                    <div
                        role="status"
                        className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                    >
                        {message}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mt-6 space-y-5"
                >
                    <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        aria-label="Six-digit verification code"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        required
                        value={otp}
                        disabled={
                            isSubmitting || isResending
                        }
                        onChange={(event) =>
                            setOTP(
                                event.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 6)
                            )
                        }
                        placeholder="000000"
                        className="w-full rounded-lg border border-gray-300 px-4 py-4 text-center text-3xl font-semibold tracking-[0.5em] outline-none focus:border-gray-900"
                    />

                    <p className="text-center text-sm text-gray-500">
                        {expiresIn > 0
                            ? `Code expires in ${minutes}:${seconds}`
                            : "Your verification code has expired."}
                    </p>

                    <button
                        type="submit"
                        disabled={
                            otp.length !== 6 ||
                            expiresIn === 0 ||
                            isSubmitting ||
                            isResending
                        }
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting && (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        )}

                        {isSubmitting
                            ? "Verifying..."
                            : "Verify and continue"}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500">
                    Didn't receive a code?

                    <button
                        type="button"
                        disabled={
                            resendAfter > 0 ||
                            isResending ||
                            isSubmitting
                        }
                        onClick={handleResend}
                        className="ml-1 font-semibold text-gray-900 disabled:text-gray-400"
                    >
                        {isResending
                            ? "Sending..."
                            : resendAfter > 0
                                ? `Resend in ${resendAfter}s`
                                : "Resend code"}
                    </button>
                </div>

                <button
                    type="button"
                    disabled={isSubmitting || isResending}
                    onClick={() => {
                        cancelChallenge();

                        navigate("/login", {
                            replace: true,
                        });
                    }}
                    className="mx-auto mt-6 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft size={16} />

                    Back to sign in
                </button>
            </div>
        </div>
    );
}

export default OTPPage;