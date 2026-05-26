import { baseApi } from '../../../shared/api/baseApi.ts';
import type { User } from '../model/types.ts';

export const getSubordinates = async () => {
    const res = await baseApi.get<User[]>('/users/subordinates');

    return res.data;
};
