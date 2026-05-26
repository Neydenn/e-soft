import { UserResponse } from '../auth/types/auth.types';
import { TaskPriority, TaskStatus } from './entities/task.entity';

export type TaskResponse = {
    id: number;
    title: string;
    description: string | null;
    dueDate: Date;
    createdAt: Date;
    updatedAt: Date;
    priority: TaskPriority;
    status: TaskStatus;
    creator: UserResponse;
    assignee: UserResponse;
};
