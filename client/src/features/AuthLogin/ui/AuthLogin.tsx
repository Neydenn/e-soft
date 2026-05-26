import {Alert, Box, Button, IconButton, InputAdornment, TextField, Typography} from '@mui/material';
import {buttonStyle, styleAuthTextField} from '../styles/styleAuthTextField.ts';
import {useState} from 'react';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {loginUser} from '../api/login.ts';
import {useNavigate} from 'react-router-dom';
import {isAxiosError} from 'axios';

export const AuthLogin = () => {
    const navigate = useNavigate();
    const [login, setLogin] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [visiblePassword, setVisiblePassword] = useState<boolean>(false);
    const [error, setError] = useState('');

    const handleClick = async () => {
        if (!password || !login) {
            setError('Введите логин и пароль');
            return;
        }

        try {
            setError('');
            await loginUser({ login, password });
            navigate('/tasks');
        } catch (requestError) {
            if (isAxiosError(requestError)) {
                const message = requestError.response?.data?.message;
                setError(Array.isArray(message) ? message[0] : message);
                return;
            }

            setError('Не удалось войти');
        }
    }

    return (
        <Box>
            <Typography sx={{ textAlign: 'center', color: '#F5F2E8', mb: 4, fontWeight: 'bold' }} variant="h4">Вход</Typography>
            <TextField
                fullWidth
                label="Введите логин"
                value={login}
                sx={styleAuthTextField}
                required
                onChange={(e) => setLogin(e.target.value)}
            />
            <TextField
                fullWidth
                label="Введите пароль"
                value={password}
                required
                type={visiblePassword ? 'text' : 'password'}
                sx={styleAuthTextField}
                onChange={(e) => setPassword(e.target.value)}
                slotProps={{
                    input: {
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton onClick={() => setVisiblePassword(prev => !prev)} sx={{color: '#F5F2E8'}}>
                                    {visiblePassword ? <VisibilityOffIcon/> : <VisibilityIcon />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }
                }}
            />
            {error && (
                <Alert sx={{ mb: 2 }} severity="error">
                    {error}
                </Alert>
            )}
            <Button sx={buttonStyle} fullWidth onClick={handleClick}>Продолжить</Button>
        </Box>
    )
}
