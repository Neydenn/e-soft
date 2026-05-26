import { baseApi } from '../../../shared/api/baseApi.ts';
import { useAuthStore } from '../../../entities/session/model/authStore.ts';
import type { AuthResponse } from '../../../entities/session/model/types.ts';

interface RegisterRequestData {
    firstName: string;
    lastName: string;
    patronymic: string;
    login: string;
    password: string;
    managerLogin: string;
}

export const register = async (data: RegisterRequestData) => {
    const requestData = {
        ...data,
        managerLogin: data.managerLogin.trim() || undefined,
    };
    const res = await baseApi.post<AuthResponse>('/auth/register', requestData);
    useAuthStore.getState().setAuth(res.data.accessToken, res.data.user);

    return res.data;
};
