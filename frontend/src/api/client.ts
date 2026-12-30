import axios from "axios";

import type {
    InternalAxiosRequestConfig,
} from "axios";

import {
    getAccessToken,
    getActiveBusinessId,
    getAuthSnapshot,
    isAuthSnapshotCurrent,
} from "../utils/auth-token";

import type {
    AuthSnapshot,
} from "../utils/auth-token";

import {
    refreshAccessToken,
    expireAuthentication,
} from "../utils/session-manager";

import type {
    AuthErrorResponse,
} from "../types/auth";

interface RetryRequestConfig
    extends InternalAxiosRequestConfig {
    _retry?: boolean;
    _authSnapshot?: AuthSnapshot;
}

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

apiClient.interceptors.request.use(
    (config: RetryRequestConfig) => {
        if (
            config._authSnapshot &&
            !isAuthSnapshotCurrent(config._authSnapshot)
        ) {
            throw new axios.CanceledError(
                "Authentication or business context has changed."
            );
        }

        config._authSnapshot ??= getAuthSnapshot();

        const accessToken = getAccessToken();
        const businessId = getActiveBusinessId();

        if (accessToken) {
            config.headers.set(
                "Authorization",
                `Bearer ${accessToken}`
            );
        } else {
            config.headers.delete("Authorization");
        }

        if (businessId) {
            const requestedBusinessId =
                config.headers.get("X-Business-Id");

            if (
                requestedBusinessId &&
                requestedBusinessId !== businessId
            ) {
                throw new axios.CanceledError(
                    "Business context has changed."
                );
            }

            config.headers.set(
                "X-Business-Id",
                businessId
            );
        } else {
            config.headers.delete("X-Business-Id");
        }

        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => {
        const config =
            response.config as RetryRequestConfig;

        if (
            config._authSnapshot &&
            !isAuthSnapshotCurrent(config._authSnapshot)
        ) {
            throw new axios.CanceledError(
                "Response belongs to an outdated authentication context."
            );
        }

        return response;
    },

    async (error: unknown) => {
        if (!axios.isAxiosError<AuthErrorResponse>(error)) {
            return Promise.reject(error);
        }

        const originalRequest =
            error.config as RetryRequestConfig | undefined;

        const snapshot = originalRequest?._authSnapshot;

        if (
            !snapshot ||
            !isAuthSnapshotCurrent(snapshot)
        ) {
            return Promise.reject(error);
        }

        const status = error.response?.status;
        const code = error.response?.data?.code;

        if (status === 401 && code === "SESSION_INVALID") {
            expireAuthentication();

            return Promise.reject(error);
        }

        if (
            !originalRequest ||
            originalRequest._retry ||
            !snapshot.sessionId ||
            status !== 401 ||
            code !== "ACCESS_TOKEN_EXPIRED"
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const previousAuthorization =
                originalRequest.headers.get("Authorization");

            const currentToken = getAccessToken();

            let accessToken: string;

            if (
                currentToken &&
                previousAuthorization !== `Bearer ${currentToken}`
            ) {
                accessToken = currentToken;
            } else {
                const refreshedSession =
                    await refreshAccessToken();

                if (
                    refreshedSession.sessionId !==
                    snapshot.sessionId
                ) {
                    throw new Error(
                        "Authentication session has changed."
                    );
                }

                accessToken = refreshedSession.accessToken;
            }

            if (!isAuthSnapshotCurrent(snapshot)) {
                throw new axios.CanceledError(
                    "Authentication or business context has changed."
                );
            }

            originalRequest.headers.set(
                "Authorization",
                `Bearer ${accessToken}`
            );

            return apiClient(originalRequest);
        } catch (refreshError) {
            if (
                isAuthSnapshotCurrent(snapshot) &&
                axios.isAxiosError(refreshError) &&
                refreshError.response?.status === 401
            ) {
                expireAuthentication();
            }

            return Promise.reject(refreshError);
        }
    }
);

export default apiClient;