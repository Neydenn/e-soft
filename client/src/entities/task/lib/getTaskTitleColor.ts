import type { Task } from '../model/types.ts';
import {getDateValue, todayDate} from './date.ts';

export const getTaskTitleColor = (task: Task) => {
    const dueDate = new Date(getDateValue(task.dueDate));
    const currentDate = new Date(todayDate());

    if (task.status === 'done') {
        return '#2E8F7D';
    }

    if (task.status !== 'canceled' && dueDate < currentDate) {
        return '#D85B5B';
    }

    return '#A7B0A6';
};
