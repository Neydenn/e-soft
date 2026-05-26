import {baseApi} from '../../../shared/api/baseApi.ts';
import type { Task, TaskFormData } from '../model/types.ts';

export const getTasks = async () => {
    const res = await baseApi.get<Task[]>('/tasks');

    return res.data;
};

export const createTask = async (data: TaskFormData) => {
    const res = await baseApi.post<Task>('/tasks', data);

    return res.data;
};

export const updateTask = async (id: number, data: Partial<TaskFormData>) => {
    const res = await baseApi.patch<Task>(`/tasks/${id}`, data);

    return res.data;
};
