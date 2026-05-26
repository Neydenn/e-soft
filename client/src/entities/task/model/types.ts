import type { User } from '../../user/model/types.ts';

export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'canceled';

export type Task = {
    id: number;
    title: string;
    description: string | null;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
    priority: TaskPriority;
    status: TaskStatus;
    creator: User;
    assignee: User;
};

export interface TaskFormData {
    title: string;
    description: string;
    dueDate: string;
    priority: TaskPriority;
    status: TaskStatus;
    assigneeId: number;
}
