import type { User } from '../../user/model/types.ts';

export type AuthResponse = {
    accessToken: string;
    user: User;
};
