import {baseApi} from '../../../shared/api/baseApi.ts';
import {useAuthStore} from '../model/authStore.ts';
import type { AuthResponse } from '../model/types.ts';

export const refreshAuth = async () => {
    try {
        const res = await baseApi.post<AuthResponse>('/auth/refresh');
        useAuthStore.getState().setAuth(res.data.accessToken, res.data.user);
    } catch {
        useAuthStore.getState().clearAuth();
    }
};

export const logout = async () => {
    await baseApi.post('/auth/logout');
    useAuthStore.getState().clearAuth();
};
