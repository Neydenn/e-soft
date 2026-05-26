export type RegisterForm = {
    firstName: string;
    lastName: string;
    patronymic: string;
    login: string;
    password: string;
    managerLogin: string;
};

export const registerFields = [
    {
        key: 'firstName',
        label: 'Введите ваше Имя',
    },
    {
        key: 'lastName',
        label: 'Введите вашу Фамилию',
    },
    {
        key: 'patronymic',
        label: 'Введите ваше Отчество',
    },
    {
        key: 'login',
        label: 'Введите логин',
    },
] as const;

export const optionalRegisterFields = [
    {
        key: 'managerLogin',
        label: 'Логин руководителя',
    },
] as const;
