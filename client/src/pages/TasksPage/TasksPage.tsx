import {Alert, Box, Typography} from '@mui/material';
import {useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {isAxiosError} from 'axios';
import {createTask, updateTask} from '../../entities/task/api/tasks.ts';
import {canEditOnlyTaskStatus} from '../../entities/task/lib/canEditOnlyTaskStatus.ts';
import {createEmptyTaskForm, createTaskForm} from '../../entities/task/lib/taskForm.ts';
import type { Task, TaskFormData } from '../../entities/task/model/types.ts';
import {logout} from '../../entities/session/api/auth.ts';
import {useAuthStore} from '../../entities/session/model/authStore.ts';
import {TasksHeader} from '../../features/tasks/header/ui/TasksHeader.tsx';
import {TaskGroupModeSwitch} from '../../features/tasks/groupMode/ui/TaskGroupModeSwitch.tsx';
import {groupTasks} from '../../features/tasks/groupTasks/model/groupTasks.ts';
import type { GroupMode } from '../../features/tasks/groupTasks/model/types.ts';
import {useTasksPageData} from '../../features/tasks/loadTasks/model/useTasksPageData.ts';
import {TaskGroupsList} from '../../features/tasks/taskList/ui/TaskGroupsList.tsx';
import {TaskModal} from '../../features/tasks/taskModal/ui/TaskModal.tsx';

export const TasksPage = () => {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const { tasks, subordinates, loading, error, loadData } =
        useTasksPageData();
    const [groupMode, setGroupMode] = useState<GroupMode>('date');
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [form, setForm] = useState<TaskFormData | null>(null);
    const [modalError, setModalError] = useState('');

    const assignees = useMemo(() => {
        if (!user) {
            return [];
        }

        return [user, ...subordinates];
    }, [subordinates, user]);

    const groupedTasks = useMemo(() => {
        if (!user) {
            return [];
        }

        return groupTasks(tasks, groupMode, user);
    }, [groupMode, tasks, user]);

    if (!user) {
        return null;
    }

    const openNewTask = () => {
        setSelectedTask(null);
        setForm(createEmptyTaskForm(user.id));
        setModalError('');
    };

    const openTask = (task: Task) => {
        setSelectedTask(task);
        setForm(createTaskForm(task));
        setModalError('');
    };

    const closeModal = () => {
        setSelectedTask(null);
        setForm(null);
        setModalError('');
    };

    const handleSave = async () => {
        if (!form || !form.title.trim() || !form.dueDate) {
            setModalError('Заполните заголовок и дату окончания');
            return;
        }

        try {
            setModalError('');

            if (selectedTask) {
                const onlyStatus = canEditOnlyTaskStatus(selectedTask, user);
                await updateTask(
                    selectedTask.id,
                    onlyStatus ? { status: form.status } : form,
                );
            } else {
                await createTask(form);
            }

            await loadData();
            closeModal();
        } catch (requestError) {
            if (isAxiosError(requestError)) {
                const message = requestError.response?.data?.message;
                setModalError(Array.isArray(message) ? message[0] : message);
                return;
            }

            setModalError('Не удалось сохранить задачу');
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/auth/login');
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                backgroundColor: '#16181A',
                color: '#F5F2E8',
                p: 4,
            }}
        >
            <TasksHeader
                user={user}
                onNewTask={openNewTask}
                onLogout={handleLogout}
            />

            <TaskGroupModeSwitch value={groupMode} onChange={setGroupMode} />

            {error && (
                <Alert sx={{ mb: 3 }} severity="error">
                    {error}
                </Alert>
            )}

            {loading ? (
                <Typography sx={{ color: '#A7B0A6' }}>Загрузка...</Typography>
            ) : (
                <TaskGroupsList groups={groupedTasks} onTaskClick={openTask} />
            )}

            <TaskModal
                form={form}
                task={selectedTask}
                assignees={assignees}
                error={modalError}
                onlyStatus={canEditOnlyTaskStatus(selectedTask, user)}
                onChange={setForm}
                onClose={closeModal}
                onSave={handleSave}
            />
        </Box>
    );
};
