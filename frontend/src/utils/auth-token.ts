let accessToken: string | null = null;
let activeBusinessId: string | null = null;

export function getAccessToken(): string | null {
    return accessToken;
}

export function setAccessToken(token: string): void {
    accessToken = token;
}

export function clearAccessToken(): void {
    accessToken = null;
}

export function getActiveBusinessId(): string | null {
    return activeBusinessId;
}

export function setActiveBusinessId(
    businessId: string | null
): void {
    activeBusinessId = businessId;
}

export function clearAuthState(): void {
    accessToken = null;
    activeBusinessId = null;
}