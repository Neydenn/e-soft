import {Box, Stack, Typography} from '@mui/material';
import {TaskCard} from '../../../../entities/task/ui/TaskCard.tsx';
import type { Task } from '../../../../entities/task/model/types.ts';
import type { TaskGroup } from '../../groupTasks/model/types.ts';

interface TaskGroupsListProps {
    groups: TaskGroup[];
    onTaskClick: (task: Task) => void;
}

export const TaskGroupsList = ({ groups, onTaskClick }: TaskGroupsListProps) => {
    return (
        <Stack spacing={3}>
            {groups.map((group) => (
                <Box key={group.title}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                        {group.title} · {group.tasks.length}
                    </Typography>
                    <Stack spacing={1.5}>
                        {group.tasks.map((task) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onClick={onTaskClick}
                            />
                        ))}
                        {group.tasks.length === 0 && (
                            <Typography sx={{ color: '#A7B0A6' }}>
                                Задач нет
                            </Typography>
                        )}
                    </Stack>
                </Box>
            ))}
        </Stack>
    );
};
