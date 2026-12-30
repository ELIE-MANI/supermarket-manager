let accessToken: string | null = null;
let activeBusinessId: string | null = null;
let activeSessionId: string | null = null;
let authGeneration = 0;

export interface AuthSnapshot {
    sessionId: string | null;
    businessId: string | null;
    generation: number;
}

export function getAccessToken(): string | null {
    return accessToken;
}

export function setAccessToken(token: string): void {
    accessToken = token;
}

export function clearAccessToken(): void {
    accessToken = null;
}

export function getActiveSessionId(): string | null {
    return activeSessionId;
}

export function setActiveSessionId(
    sessionId: string | null
): void {
    if (activeSessionId !== sessionId) {
        authGeneration++;
    }

    activeSessionId = sessionId;
}

export function getActiveBusinessId(): string | null {
    return activeBusinessId;
}

export function setActiveBusinessId(
    businessId: string | null
): void {
    if (activeBusinessId !== businessId) {
        authGeneration++;
    }

    activeBusinessId = businessId;
}

export function getAuthSnapshot(): AuthSnapshot {
    return {
        sessionId: activeSessionId,
        businessId: activeBusinessId,
        generation: authGeneration,
    };
}

export function isAuthSnapshotCurrent(
    snapshot: AuthSnapshot
): boolean {
    return (
        snapshot.sessionId === activeSessionId &&
        snapshot.businessId === activeBusinessId &&
        snapshot.generation === authGeneration
    );
}

export function clearAuthState(): void {
    accessToken = null;
    activeBusinessId = null;
    activeSessionId = null;

    authGeneration++;
}