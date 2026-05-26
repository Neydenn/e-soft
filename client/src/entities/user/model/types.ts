export type User = {
    id: number;
    firstName: string;
    lastName: string;
    patronymic: string | null;
    login: string;
    manager: User | null;
};
