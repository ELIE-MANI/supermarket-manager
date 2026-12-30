import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import axios from "axios";

import { AuthContext } from "./auth-context";

import * as authApi from "../api/auth.api";

import {
    clearAuthState,
    getAccessToken,
    setAccessToken,
    setActiveBusinessId,
    setActiveSessionId,
    getAuthSnapshot,
    isAuthSnapshotCurrent,
} from "../utils/auth-token";

import {
    AUTH_EXPIRED_EVENT,
    refreshAccessToken,
    withSessionLock,
} from "../utils/session-manager";

import type {
    AuthBusiness,
    AuthSession,
    AuthUser,
    LoginCredentials,
    LoginResponse,
    TokenResponse,
} from "../types/auth";

const BUSINESS_STORAGE_KEY =
    "supermarket-manager-active-business";

interface AuthProviderProps {
    children: ReactNode;
}

function resolveActiveBusiness(
    userId: string,
    businesses: AuthBusiness[]
): AuthBusiness | null {
    const savedBusinessId = localStorage.getItem(
        `${BUSINESS_STORAGE_KEY}:${userId}`
    );

    const savedBusiness = businesses.find(
        (business) => business.id === savedBusinessId
    );

    if (savedBusiness) {
        return savedBusiness;
    }

    if (businesses.length === 1) {
        return businesses[0];
    }

    return null;
}

function AuthProvider({
    children,
}: AuthProviderProps) {
    const [session, setSession] =
        useState<AuthSession | null>(null);

    const [challenge, setChallenge] =
        useState<LoginResponse | null>(null);

    const [isLoading, setIsLoading] = useState(true);

    const [initializationError, setInitializationError] =
        useState<string | null>(null);

    const restorePromise =
        useRef<Promise<void> | null>(null);

    const clearSession = useCallback(() => {
        clearAuthState();
        setSession(null);
        setChallenge(null);
    }, []);

    const initializeSession = useCallback(
        (
            tokens: TokenResponse,
            user: AuthUser,
            businesses: AuthBusiness[]
        ) => {
            const activeBusiness = resolveActiveBusiness(
                user.id,
                businesses
            );

         setActiveSessionId(tokens.sessionId);
            setAccessToken(tokens.accessToken);

            setActiveBusinessId(
                activeBusiness?.id ?? null
            );

            setSession({
                sessionId: tokens.sessionId,
                user,
                businesses,
                activeBusiness,
                sessionExpiresAt: tokens.sessionExpiresAt,
            });

            setChallenge(null);
            setInitializationError(null);
        },
        []
    );

    const restoreSession = useCallback((): Promise<void> => {
        if (restorePromise.current) {
            return restorePromise.current;
        }

        setIsLoading(true);
        setInitializationError(null);

        restorePromise.current = (async () => {
            try {
               const snapshot = getAuthSnapshot();

            const tokens = await refreshAccessToken();

            const profile = await authApi.getMe(
                tokens.accessToken
            );

            if (
                !isAuthSnapshotCurrent(snapshot) ||
                profile.sessionId !== tokens.sessionId
            ) {
                throw new Error(
                    "Authentication session has changed."
                );
            }

            initializeSession(
                tokens,
                profile.user,
                profile.businesses
            );
            } catch (error) {
                clearSession();

                if (
                    !axios.isAxiosError(error) ||
                    error.response?.status !== 401
                ) {
                    setInitializationError(
                        "Unable to connect to the server. Please try again."
                    );
                }
            } finally {
                setIsLoading(false);
                restorePromise.current = null;
            }
        })();

        return restorePromise.current;
    }, [clearSession, initializeSession]);

    useEffect(() => {
        void restoreSession();

        const handleExpiredSession = () => {
            clearSession();
        };

        window.addEventListener(
            AUTH_EXPIRED_EVENT,
            handleExpiredSession
        );

        return () => {
            window.removeEventListener(
                AUTH_EXPIRED_EVENT,
                handleExpiredSession
            );
        };
    }, [restoreSession, clearSession]);

    const login = async (
        credentials: LoginCredentials
    ): Promise<void> => {
        const response = await authApi.login(credentials);

        setChallenge(response);
    };

    const verifyOTP = async (
        otp: string
    ): Promise<void> => {
        if (!challenge) {
            throw new Error(
                "Authentication challenge is unavailable."
            );
        }
          const snapshot = getAuthSnapshot();

        const response = await withSessionLock(async () => {
            if (!isAuthSnapshotCurrent(snapshot)) {
                throw new Error(
                    "Authentication context has changed."
                );
            }

            return authApi.verifyOTP({
                challengeId: challenge.challengeId,
                otp,
            });
        });

        if (!isAuthSnapshotCurrent(snapshot)) {
            throw new Error(
                "Authentication context has changed."
            );
        }
        initializeSession(
            response,
            response.user,
            response.businesses
        );
    };

    const resendOTP = async () => {
        if (!challenge) {
            throw new Error(
                "Authentication challenge is unavailable."
            );
        }

        const response = await authApi.resendOTP({
            challengeId: challenge.challengeId,
        });

        setChallenge(response);

        return response;
    };

    const selectBusiness = async (
        businessId: string
    ): Promise<void> => {
        if (!session) {
            throw new Error("Authentication required.");
        }
        const snapshot = getAuthSnapshot();

        const business = session.businesses.find(
            (item) => item.id === businessId
        );

        if (!business) {
            throw new Error(
                "You do not have access to this business."
            );
        }

        let accessToken = getAccessToken();

        if (!accessToken) {
            const tokens = await refreshAccessToken();
            accessToken = tokens.accessToken;
        }

        let context;

        try {
            context = await authApi.getBusinessContext(
                accessToken,
                businessId
            );
        } catch (error) {
            if (
                axios.isAxiosError(error) &&
                error.response?.status === 401 &&
                error.response.data?.code ===
                    "ACCESS_TOKEN_EXPIRED"
            ) {
                const tokens = await refreshAccessToken();

                context = await authApi.getBusinessContext(
                    tokens.accessToken,
                    businessId
                );
            } else {
                throw error;
            }
        }
        if (!isAuthSnapshotCurrent(snapshot)) {
            throw new Error(
                "Authentication or business context has changed."
            );
        }

        const activeBusiness: AuthBusiness = {
            ...business,
            role: context.role,
        };

        setActiveBusinessId(activeBusiness.id);

        localStorage.setItem(
            `${BUSINESS_STORAGE_KEY}:${session.user.id}`,
            activeBusiness.id
        );

        setSession((current) =>
            current
                ? {
                    ...current,
                    activeBusiness,
                }
                : null
        );
    };

   const logout = async (): Promise<void> => {
    const snapshot = getAuthSnapshot();

    let accessToken = getAccessToken();

    if (!accessToken) {
        const tokens = await refreshAccessToken();
        accessToken = tokens.accessToken;
    }

    try {
        await withSessionLock(async () => {
            if (!isAuthSnapshotCurrent(snapshot)) {
                throw new Error(
                    "Authentication context has changed."
                );
            }

            await authApi.logout(accessToken);
            clearSession();
        });
    } catch (error) {
        if (
            axios.isAxiosError(error) &&
            error.response?.status === 401 &&
            error.response.data?.code ===
                "ACCESS_TOKEN_EXPIRED" &&
            isAuthSnapshotCurrent(snapshot)
        ) {
            const tokens = await refreshAccessToken();

            await withSessionLock(async () => {
                if (!isAuthSnapshotCurrent(snapshot)) {
                    throw new Error(
                        "Authentication context has changed."
                    );
                }

                await authApi.logout(tokens.accessToken);
                clearSession();
            });
        } else {
            throw error;
        }
    }
};

    const cancelChallenge = () => {
        setChallenge(null);
    };

    return (
        <AuthContext.Provider
            value={{
                session,
                challenge,
                isLoading,
                initializationError,
                isAuthenticated: Boolean(session),
                login,
                verifyOTP,
                resendOTP,
                selectBusiness,
                logout,
                cancelChallenge,
                restoreSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;