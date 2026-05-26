import type { User } from '../model/types.ts';

export const getFullName = (user: User) =>
    [user.lastName, user.firstName, user.patronymic].filter(Boolean).join(' ');
