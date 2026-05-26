import type { TaskPriority, TaskStatus } from './types.ts';

export const priorityLabels: Record<TaskPriority, string> = {
    high: 'Высокий',
    medium: 'Средний',
    low: 'Низкий',
};

export const statusLabels: Record<TaskStatus, string> = {
    todo: 'К выполнению',
    in_progress: 'Выполняется',
    done: 'Выполнена',
    canceled: 'Отменена',
};
