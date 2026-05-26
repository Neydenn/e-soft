import type { User } from '../../user/model/types.ts';
import type { Task } from '../model/types.ts';

export const canEditOnlyTaskStatus = (task: Task | null, user: User) =>
    task !== null &&
    user.manager?.id !== undefined &&
    task.creator.id === user.manager.id;
