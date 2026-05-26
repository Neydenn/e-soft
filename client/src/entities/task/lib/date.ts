export const todayDate = () => new Date().toISOString().slice(0, 10);

export const getDateValue = (date: string) => date.slice(0, 10);

export const formatDate = (date: string) =>
    new Intl.DateTimeFormat('ru-RU').format(new Date(date));
