import axios from "axios";

import { refreshSession } from "../api/auth.api";

import {
    setAccessToken,
    clearAuthState,
    getAuthSnapshot,
    isAuthSnapshotCurrent,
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

export async function withSessionLock<T>(
    operation: () => Promise<T>
): Promise<T> {
    if (
        typeof navigator !== "undefined" &&
        navigator.locks
    ) {
        return navigator.locks.request(
            "supermarket-manager-session-refresh",
            operation
        );
    }

    return operation();
}

export function refreshAccessToken(): Promise<RefreshResponse> {
    if (!refreshPromise) {
        const snapshot = getAuthSnapshot();

        refreshPromise = withSessionLock(async () => {
            if (!isAuthSnapshotCurrent(snapshot)) {
                throw new Error(
                    "Authentication context has changed."
                );
            }

            const response = await executeRefresh();

            if (!isAuthSnapshotCurrent(snapshot)) {
                throw new Error(
                    "Authentication context has changed."
                );
            }

            if (
                snapshot.sessionId &&
                response.sessionId !== snapshot.sessionId
            ) {
                expireAuthentication();

                throw new Error(
                    "Authentication session has changed."
                );
            }

            setAccessToken(response.accessToken);

            return response;
        }).finally(() => {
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