import axios from "axios";

import type { AuthErrorResponse } from "../types/auth";

export function getAuthErrorMessage(
    error: unknown,
    fallback = "Something went wrong. Please try again."
): string {
    if (axios.isAxiosError<AuthErrorResponse>(error)) {
        return error.response?.data?.message ?? fallback;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return fallback;
}