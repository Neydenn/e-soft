import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { useEffect, type ReactNode } from 'react';
import { AuthPage } from './pages/AuthPage/AuthPage.tsx';
import { TasksPage } from './pages/TasksPage/TasksPage.tsx';
import { refreshAuth } from './entities/session/api/auth.ts';
import { initAuthInterceptors } from './entities/session/api/initAuthInterceptors.ts';
import { useAuthStore } from './entities/session/model/authStore.ts';

initAuthInterceptors();

interface ProtectedRouteProps {
    children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const accessToken = useAuthStore((state) => state.accessToken);

    if (!accessToken) {
        return <Navigate to="/auth/login" replace />;
    }

    return children;
};

export default function App () {
    const accessToken = useAuthStore((state) => state.accessToken);
    const isReady = useAuthStore((state) => state.isReady);

    useEffect(() => {
        void refreshAuth();
    }, []);

    if (!isReady) {
        return (
            <Box sx={{ minHeight: '100vh', backgroundColor: '#16181A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography sx={{ color: '#F5F2E8' }}>Загрузка...</Typography>
            </Box>
        );
    }

    return (
        <Router>
            <Routes>
                <Route path="/" element={<Navigate to={accessToken ? '/tasks' : '/auth/login'} replace />} />
                <Route path="/auth/login" element={accessToken ? <Navigate to="/tasks" replace /> : <AuthPage />} />
                <Route
                    path="/tasks"
                    element={
                        <ProtectedRoute>
                            <TasksPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}
