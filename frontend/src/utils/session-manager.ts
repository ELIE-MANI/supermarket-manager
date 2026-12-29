import axios from "axios";

import { refreshSession } from "../api/auth.api";

import {
    setAccessToken,
    clearAuthState,
} from "./auth-token";

import type {
    AuthErrorResponse,
    RefreshResponse,
} from "../types/auth";

let refreshPromise: Promise<RefreshResponse> | null = null;

export const AUTH_EXPIRED_EVENT = "auth:expired";

async function executeRefresh(): Promise<RefreshResponse> {
    try {
        return await refreshSession();
    } catch (error) {
        if (
            axios.isAxiosError<AuthErrorResponse>(error) &&
            error.response?.status === 409 &&
            error.response.data?.code ===
                "REFRESH_ALREADY_ROTATED"
        ) {
            await new Promise<void>((resolve) => {
                setTimeout(resolve, 500);
            });

            return await refreshSession();
        }

        throw error;
    }
}

async function refreshWithLock(): Promise<RefreshResponse> {
    if (
        typeof navigator !== "undefined" &&
        navigator.locks
    ) {
        return navigator.locks.request(
            "supermarket-manager-session-refresh",
            executeRefresh
        );
    }

    return executeRefresh();
}

export function refreshAccessToken(): Promise<RefreshResponse> {
    if (!refreshPromise) {
        refreshPromise = refreshWithLock()
            .then((response) => {
                setAccessToken(response.accessToken);

                return response;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
}

export function expireAuthentication(): void {
    clearAuthState();

    window.dispatchEvent(
        new Event(AUTH_EXPIRED_EVENT)
    );
}