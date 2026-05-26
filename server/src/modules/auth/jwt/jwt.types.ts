export interface AccessTokenPayload {
    sub: number;
    login: string;
    role: string | null;
}

export interface RefreshTokenPayload extends AccessTokenPayload {
    jti: string;
}

export interface Tokens {
    accessToken: string;
    refreshToken: string;
}
