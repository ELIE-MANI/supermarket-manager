import axios from "axios";

import type {
    InternalAxiosRequestConfig,
} from "axios";

import {
    getAccessToken,
    getActiveBusinessId,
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
    (config) => {
        const accessToken = getAccessToken();
        const businessId = getActiveBusinessId();

        if (accessToken) {
            config.headers.set(
                "Authorization",
                `Bearer ${accessToken}`
            );
        }

        if (
            businessId &&
            !config.headers.has("X-Business-Id")
        ) {
            config.headers.set(
                "X-Business-Id",
                businessId
            );
        }

        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,

    async (error: unknown) => {
        if (!axios.isAxiosError<AuthErrorResponse>(error)) {
            return Promise.reject(error);
        }

        const originalRequest =
            error.config as RetryRequestConfig | undefined;

        const status = error.response?.status;
        const code = error.response?.data?.code;

        if (status === 401 && code === "SESSION_INVALID") {
            expireAuthentication();

            return Promise.reject(error);
        }

        if (
            !originalRequest ||
            originalRequest._retry ||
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

                accessToken = refreshedSession.accessToken;
            }

            originalRequest.headers.set(
                "Authorization",
                `Bearer ${accessToken}`
            );

            return apiClient(originalRequest);
        } catch (refreshError) {
            if (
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