export type CreateUserData = {
    first_name: string;
    last_name: string;
    patronymic: string;
    login: string;
    password_hash: string;
    manager?: {
        id: number;
    } | null;
};

export type UserResponse = {
    id: number;
    firstName: string;
    lastName: string;
    patronymic: string | null;
    login: string;
    manager: UserResponse | null;
};

export type AuthResponse = {
    accessToken: string;
    refreshToken: string;
    user: UserResponse;
};
