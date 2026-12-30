import { createContext } from "react";

import type {
    AuthSession,
    LoginCredentials,
    LoginResponse,
    ResendOTPResponse,
} from "../types/auth";

export interface AuthContextValue {
    session: AuthSession | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    initializationError: string | null;
    challenge: LoginResponse | null;

    login: (
        credentials: LoginCredentials
    ) => Promise<void>;

    verifyOTP: (otp: string) => Promise<void>;

    resendOTP: () => Promise<ResendOTPResponse>;

    selectBusiness: (businessId: string) => Promise<void>;

    logout: () => Promise<void>;

    cancelChallenge: () => void;

    restoreSession: () => Promise<void>;
}

export const AuthContext =
    createContext<AuthContextValue | undefined>(
        undefined
    );