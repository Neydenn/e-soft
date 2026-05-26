import {Box, Button, Stack, Typography} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LogoutIcon from '@mui/icons-material/Logout';
import {getFullName} from '../../../../entities/user/lib/getFullName.ts';
import type { User } from '../../../../entities/user/model/types.ts';

interface TasksHeaderProps {
    user: User;
    onNewTask: () => void;
    onLogout: () => void;
}

export const TasksHeader = ({
    user,
    onNewTask,
    onLogout,
}: TasksHeaderProps) => {
    return (
        <Stack
            direction="row"
            sx={{
                mb: 4,
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
        >
            <Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    TODO list
                </Typography>
                <Typography sx={{ color: '#A7B0A6' }}>
                    {getFullName(user)}
                </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={onNewTask}
                >
                    Новая задача
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<LogoutIcon />}
                    onClick={onLogout}
                >
                    Выйти
                </Button>
            </Stack>
        </Stack>
    );
};
