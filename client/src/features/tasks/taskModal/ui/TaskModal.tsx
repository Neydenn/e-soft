import {Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Select, Stack, TextField,} from '@mui/material';
import {priorityLabels, statusLabels} from '../../../../entities/task/model/constants.ts';
import type {Task, TaskFormData, TaskPriority, TaskStatus,} from '../../../../entities/task/model/types.ts';
import {getFullName} from '../../../../entities/user/lib/getFullName.ts';
import type { User } from '../../../../entities/user/model/types.ts';

interface TaskModalProps {
    form: TaskFormData | null;
    task: Task | null;
    assignees: User[];
    error: string;
    onlyStatus: boolean;
    onChange: (form: TaskFormData) => void;
    onClose: () => void;
    onSave: () => void;
}

export const TaskModal = ({
    form,
    task,
    assignees,
    error,
    onlyStatus,
    onChange,
    onClose,
    onSave,
}: TaskModalProps) => {
    return (
        <Dialog open={Boolean(form)} onClose={onClose} fullWidth maxWidth="sm">
            {form && (
                <>
                    <DialogTitle>
                        {task ? 'Редактирование задачи' : 'Новая задача'}
                    </DialogTitle>
                    <DialogContent>
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            {error && <Alert severity="error">{error}</Alert>}
                            <TextField
                                label="Заголовок"
                                value={form.title}
                                disabled={onlyStatus}
                                onChange={(e) =>
                                    onChange({ ...form, title: e.target.value })
                                }
                                fullWidth
                            />
                            <TextField
                                label="Описание"
                                value={form.description}
                                disabled={onlyStatus}
                                onChange={(e) =>
                                    onChange({
                                        ...form,
                                        description: e.target.value,
                                    })
                                }
                                fullWidth
                                multiline
                                minRows={3}
                            />
                            <TextField
                                label="Дата окончания"
                                type="date"
                                value={form.dueDate}
                                disabled={onlyStatus}
                                onChange={(e) =>
                                    onChange({ ...form, dueDate: e.target.value })
                                }
                                fullWidth
                                slotProps={{ inputLabel: { shrink: true } }}
                            />
                            <FormControl fullWidth disabled={onlyStatus}>
                                <InputLabel>Приоритет</InputLabel>
                                <Select
                                    label="Приоритет"
                                    value={form.priority}
                                    onChange={(e) =>
                                        onChange({
                                            ...form,
                                            priority: e.target
                                                .value as TaskPriority,
                                        })
                                    }
                                >
                                    {Object.entries(priorityLabels).map(
                                        ([value, label]) => (
                                            <MenuItem key={value} value={value}>
                                                {label}
                                            </MenuItem>
                                        ),
                                    )}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth>
                                <InputLabel>Статус</InputLabel>
                                <Select
                                    label="Статус"
                                    value={form.status}
                                    onChange={(e) =>
                                        onChange({
                                            ...form,
                                            status: e.target.value as TaskStatus,
                                        })
                                    }
                                >
                                    {Object.entries(statusLabels).map(
                                        ([value, label]) => (
                                            <MenuItem key={value} value={value}>
                                                {label}
                                            </MenuItem>
                                        ),
                                    )}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth disabled={onlyStatus}>
                                <InputLabel>Ответственный</InputLabel>
                                <Select
                                    label="Ответственный"
                                    value={form.assigneeId}
                                    onChange={(e) =>
                                        onChange({
                                            ...form,
                                            assigneeId: Number(e.target.value),
                                        })
                                    }
                                >
                                    {assignees.map((assignee) => (
                                        <MenuItem
                                            key={assignee.id}
                                            value={assignee.id}
                                        >
                                            {getFullName(assignee)}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={onClose}>Отмена</Button>
                        <Button variant="contained" onClick={onSave}>
                            Сохранить
                        </Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
};
