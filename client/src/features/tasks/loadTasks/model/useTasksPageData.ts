import {useEffect, useState} from 'react';
import {getTasks} from '../../../../entities/task/api/tasks.ts';
import type { Task } from '../../../../entities/task/model/types.ts';
import {getSubordinates} from '../../../../entities/user/api/getSubordinates.ts';
import type { User } from '../../../../entities/user/model/types.ts';

const fetchTasksPageData = () => Promise.all([getTasks(), getSubordinates()]);

export const useTasksPageData = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [subordinates, setSubordinates] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadData = async () => {
        try {
            setError('');
            const [tasksData, subordinatesData] = await fetchTasksPageData();
            setTasks(tasksData);
            setSubordinates(subordinatesData);
        } catch {
            setError('Не удалось загрузить задачи');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isActive = true;

        fetchTasksPageData()
            .then(([tasksData, subordinatesData]) => {
                if (!isActive) {
                    return;
                }

                setTasks(tasksData);
                setSubordinates(subordinatesData);
            })
            .catch(() => {
                if (isActive) {
                    setError('Не удалось загрузить задачи');
                }
            })
            .finally(() => {
                if (isActive) {
                    setLoading(false);
                }
            });

        return () => {
            isActive = false;
        };
    }, []);

    return {
        tasks,
        subordinates,
        loading,
        error,
        loadData,
    };
};
