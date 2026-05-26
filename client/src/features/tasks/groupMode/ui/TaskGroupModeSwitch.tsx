import {Button, Stack} from '@mui/material';
import type { GroupMode } from '../../groupTasks/model/types.ts';

interface TaskGroupModeSwitchProps {
    value: GroupMode;
    onChange: (value: GroupMode) => void;
}

export const TaskGroupModeSwitch = ({
    value,
    onChange,
}: TaskGroupModeSwitchProps) => {
    return (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
            <Button
                variant={value === 'date' ? 'contained' : 'outlined'}
                onClick={() => onChange('date')}
            >
                По дате
            </Button>
            <Button
                variant={value === 'assignee' ? 'contained' : 'outlined'}
                onClick={() => onChange('assignee')}
            >
                По ответственным
            </Button>
            <Button
                variant={value === 'all' ? 'contained' : 'outlined'}
                onClick={() => onChange('all')}
            >
                Все задачи
            </Button>
        </Stack>
    );
};
