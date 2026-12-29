export type BusinessRole = "OWNER" | "MANAGER" | "CASHIER";

export interface AuthUser {
    id: string;
    name: string;
    email: string;
}

export interface AuthBusiness {
    id: string;
    name: string;
    role: BusinessRole;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface LoginResponse {
    requiresOTP: true;
    challengeId: string;
    expiresIn: number;
    resendAfter: number;
    message: string;
}

export interface VerifyOTPRequest {
    challengeId: string;
    otp: string;
}

export interface ResendOTPRequest {
    challengeId: string;
}

export interface ResendOTPResponse extends LoginResponse {
    remainingResends: number;
}

export interface TokenResponse {
    sessionId: string;
    accessToken: string;
    tokenType: "Bearer";
    expiresIn: number;
    sessionExpiresAt: string;
}

export interface VerifyOTPResponse extends TokenResponse {
    user: AuthUser;
    businesses: AuthBusiness[];
}

export type RefreshResponse = TokenResponse;

export interface MeResponse {
    message: string;
    userId: string;
    sessionId: string;
    user: AuthUser;
    businesses: AuthBusiness[];
}

export interface AuthSession {
    sessionId: string;
    user: AuthUser;
    businesses: AuthBusiness[];
    activeBusiness: AuthBusiness | null;
    sessionExpiresAt: string;
}

export interface BusinessContextResponse {
    message: string;
    businessId: string;
    role: BusinessRole;
}

export interface AuthErrorResponse {
    message: string;
    code?: string;
}

export interface LogoutResponse {
    message: string;
}