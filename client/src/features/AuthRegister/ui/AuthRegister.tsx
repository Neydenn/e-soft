import { Alert, Box, Button, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { buttonStyle, styleAuthTextField } from '../../AuthLogin/styles/styleAuthTextField.ts';
import { optionalRegisterFields, registerFields, type RegisterForm } from '../model/create-fields.ts';
import { register } from '../api/register.ts';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';

export const AuthRegister = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState<RegisterForm>({
        firstName: '',
        lastName: '',
        patronymic: '',
        login: '',
        password: '',
        managerLogin: '',
    });

    const [visiblePassword, setVisiblePassword] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (key: keyof RegisterForm, value: string) => {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const isFormValid = [
        form.firstName,
        form.lastName,
        form.patronymic,
        form.login,
        form.password,
    ].every((value) => value.trim() !== '');

    const handleClick = async () => {
        if (!isFormValid) {
            return;
        }

        try {
            setError('');
            await register(form);
            navigate('/tasks');
        } catch (requestError) {
            if (isAxiosError(requestError)) {
                const message = requestError.response?.data?.message;
                setError(Array.isArray(message) ? message[0] : message);
                return;
            }

            setError('Не удалось зарегистрироваться');
        }
    }

    return (
        <Box>
            <Typography
                sx={{
                    textAlign: 'center',
                    color: '#F5F2E8',
                    mb: 4,
                    fontWeight: 'bold',
                }}
                variant="h4"
            >
                Регистрация
            </Typography>

            {registerFields.map((field) => (
                <TextField
                    key={field.key}
                    value={form[field.key]}
                    fullWidth
                    required
                    label={field.label}
                    sx={styleAuthTextField}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                />
            ))}

            {optionalRegisterFields.map((field) => (
                <TextField
                    key={field.key}
                    value={form[field.key]}
                    fullWidth
                    label={field.label}
                    sx={styleAuthTextField}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                />
            ))}

            <TextField
                value={form.password}
                fullWidth
                label="Введите пароль"
                required
                type={visiblePassword ? 'text' : 'password'}
                sx={styleAuthTextField}
                onChange={(e) => handleChange('password', e.target.value)}
                slotProps={{
                    input: {
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setVisiblePassword((prev) => !prev)}
                                    sx={{ color: '#F5F2E8' }}
                                >
                                    {visiblePassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    },
                }}
            />

            {error && (
                <Alert sx={{ mb: 2 }} severity="error">
                    {error}
                </Alert>
            )}

            <Button sx={buttonStyle} disabled={!isFormValid} fullWidth onClick={handleClick}>
                Зарегистрироваться
            </Button>
        </Box>
    );
};
