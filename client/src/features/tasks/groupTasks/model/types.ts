import type { Task } from '../../../../entities/task/model/types.ts';

export type GroupMode = 'date' | 'assignee' | 'all';

export type TaskGroup = {
    title: string;
    tasks: Task[];
};
