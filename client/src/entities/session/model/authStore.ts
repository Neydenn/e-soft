import {create} from 'zustand';
import type { User } from '../../user/model/types.ts';

interface AuthState {
    accessToken: string | null;
    user: User | null;
    isReady: boolean;
    setAuth: (accessToken: string, user: User) => void;
    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    accessToken: null,
    user: null,
    isReady: false,
    setAuth: (accessToken, user) => set({ accessToken, user, isReady: true }),
    clearAuth: () => set({ accessToken: null, user: null, isReady: true }),
}));
