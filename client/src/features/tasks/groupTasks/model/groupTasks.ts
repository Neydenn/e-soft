import {getDateValue, todayDate} from '../../../../entities/task/lib/date.ts';
import type { Task } from '../../../../entities/task/model/types.ts';
import {getFullName} from '../../../../entities/user/lib/getFullName.ts';
import type { User } from '../../../../entities/user/model/types.ts';
import type { GroupMode, TaskGroup } from './types.ts';

export const groupTasks = (
    tasks: Task[],
    groupMode: GroupMode,
    user: User,
): TaskGroup[] => {
    const sortedTasks = [...tasks].sort(
        (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    if (groupMode === 'all') {
        return [{ title: 'Все задачи', tasks: sortedTasks }];
    }

    if (groupMode === 'assignee') {
        const groups = new Map<number, TaskGroup>();

        sortedTasks.forEach((task) => {
            const group = groups.get(task.assignee.id) ?? {
                title: getFullName(task.assignee),
                tasks: [],
            };
            group.tasks.push(task);
            groups.set(task.assignee.id, group);
        });

        return Array.from(groups.values());
    }

    const currentDate = new Date(todayDate());
    const weekDate = new Date(todayDate());
    weekDate.setDate(weekDate.getDate() + 7);
    const groups: TaskGroup[] = [
        { title: 'На сегодня', tasks: [] },
        { title: 'На неделю', tasks: [] },
        { title: 'На будущее', tasks: [] },
    ];

    sortedTasks
        .filter((task) => task.assignee.id === user.id)
        .forEach((task) => {
            const dueDate = new Date(getDateValue(task.dueDate));

            if (dueDate <= currentDate) {
                groups[0].tasks.push(task);
                return;
            }

            if (dueDate <= weekDate) {
                groups[1].tasks.push(task);
                return;
            }

            groups[2].tasks.push(task);
        });

    return groups;
};
