import type { Task, TaskFormData } from '../model/types.ts';
import {getDateValue, todayDate} from './date.ts';

export const createEmptyTaskForm = (userId: number): TaskFormData => ({
    title: '',
    description: '',
    dueDate: todayDate(),
    priority: 'medium',
    status: 'todo',
    assigneeId: userId,
});

export const createTaskForm = (task: Task): TaskFormData => ({
    title: task.title,
    description: task.description ?? '',
    dueDate: getDateValue(task.dueDate),
    priority: task.priority,
    status: task.status,
    assigneeId: task.assignee.id,
});
