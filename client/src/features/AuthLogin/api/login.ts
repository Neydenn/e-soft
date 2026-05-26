import { baseApi } from '../../../shared/api/baseApi.ts';
import { useAuthStore } from '../../../entities/session/model/authStore.ts';
import type { AuthResponse } from '../../../entities/session/model/types.ts';

interface LoginRequestData {
    login: string;
    password: string;
}

export const loginUser = async (data: LoginRequestData) => {
    const res = await baseApi.post<AuthResponse>('/auth/login', data);
    useAuthStore.getState().setAuth(res.data.accessToken, res.data.user);

    return res.data;
};
