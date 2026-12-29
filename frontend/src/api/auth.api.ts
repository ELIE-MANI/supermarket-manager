import authClient from "./auth-client";

import type {
    LoginCredentials,
    LoginResponse,
    VerifyOTPRequest,
    VerifyOTPResponse,
    ResendOTPRequest,
    ResendOTPResponse,
    RefreshResponse,
    MeResponse,
    LogoutResponse,
    BusinessContextResponse,
} from "../types/auth";

export async function login(
    credentials: LoginCredentials
): Promise<LoginResponse> {
    const response = await authClient.post<LoginResponse>(
        "/auth/login",
        credentials
    );

    return response.data;
}

export async function verifyOTP(
    input: VerifyOTPRequest
): Promise<VerifyOTPResponse> {
    const response = await authClient.post<VerifyOTPResponse>(
        "/auth/verify-otp",
        input
    );

    return response.data;
}

export async function resendOTP(
    input: ResendOTPRequest
): Promise<ResendOTPResponse> {
    const response = await authClient.post<ResendOTPResponse>(
        "/auth/resend-otp",
        input
    );

    return response.data;
}

export async function refreshSession(): Promise<RefreshResponse> {
    const response = await authClient.post<RefreshResponse>(
        "/auth/refresh"
    );

    return response.data;
}

export async function getMe(
    accessToken: string
): Promise<MeResponse> {
    const response = await authClient.get<MeResponse>(
        "/me",
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    return response.data;
}

export async function getBusinessContext(
    accessToken: string,
    businessId: string
): Promise<BusinessContextResponse> {
    const response =
        await authClient.get<BusinessContextResponse>(
            "/business-context",
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "X-Business-Id": businessId,
                },
            }
        );

    return response.data;
}

export async function logout(
    accessToken: string
): Promise<LogoutResponse> {
    const response = await authClient.post<LogoutResponse>(
        "/auth/logout",
        undefined,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    return response.data;
}

export async function logoutAll(
    accessToken: string
): Promise<LogoutResponse> {
    const response = await authClient.post<LogoutResponse>(
        "/auth/logout-all",
        undefined,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    return response.data;
}