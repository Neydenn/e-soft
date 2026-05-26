import {baseApi} from '../../../shared/api/baseApi.ts';
import {useAuthStore} from '../model/authStore.ts';
import type { AuthResponse } from '../model/types.ts';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

interface RetryRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

export const initAuthInterceptors = () => {
    baseApi.interceptors.request.use((config) => {
        const token = useAuthStore.getState().accessToken;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    });

    baseApi.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const config = error.config as RetryRequestConfig | undefined;

            if (
                error.response?.status !== 401 ||
                !config ||
                config._retry ||
                config.url === '/auth/refresh' ||
                config.url === '/auth/login'
            ) {
                return Promise.reject(error);
            }

            config._retry = true;

            try {
                const response =
                    await baseApi.post<AuthResponse>('/auth/refresh');
                useAuthStore
                    .getState()
                    .setAuth(response.data.accessToken, response.data.user);
                config.headers.Authorization = `Bearer ${response.data.accessToken}`;

                return baseApi(config);
            } catch (refreshError) {
                useAuthStore.getState().clearAuth();

                return Promise.reject(refreshError);
            }
        },
    );
};
