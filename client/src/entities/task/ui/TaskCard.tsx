import {Box, Chip, Stack, Typography} from '@mui/material';
import {getFullName} from '../../user/lib/getFullName.ts';
import {formatDate} from '../lib/date.ts';
import {getTaskTitleColor} from '../lib/getTaskTitleColor.ts';
import {priorityLabels, statusLabels} from '../model/constants.ts';
import type { Task } from '../model/types.ts';

const chipStyle = {
    backgroundColor: '#3A463F',
    color: '#F5F2E8',
    '& .MuiChip-label': {
        color: '#F5F2E8',
    },
};

interface TaskCardProps {
    task: Task;
    onClick: (task: Task) => void;
}

export const TaskCard = ({ task, onClick }: TaskCardProps) => {
    return (
        <Box
            onClick={() => onClick(task)}
            sx={{
                p: 2,
                borderRadius: '8px',
                border: '1px solid #3A463F',
                backgroundColor: '#222725',
                cursor: 'pointer',
            }}
        >
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between' }}
            >
                <Box>
                    <Typography
                        sx={{ color: getTaskTitleColor(task), fontWeight: 700 }}
                    >
                        {task.title}
                    </Typography>
                    <Typography sx={{ color: '#A7B0A6', mt: 0.5 }}>
                        Ответственный: {getFullName(task.assignee)}
                    </Typography>
                </Box>
                <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    sx={{ flexWrap: 'wrap' }}
                >
                    <Chip sx={chipStyle} label={priorityLabels[task.priority]} />
                    <Chip sx={chipStyle} label={formatDate(task.dueDate)} />
                    <Chip sx={chipStyle} label={statusLabels[task.status]} />
                </Stack>
            </Stack>
        </Box>
    );
};
