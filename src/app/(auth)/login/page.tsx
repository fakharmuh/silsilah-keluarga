'use client';

import React, { useState } from 'react';
import {
    Box,
    Button,
    TextField,
    Typography,
    InputAdornment,
    IconButton,
    Paper,
    Alert,
    CircularProgress,
    Link as MuiLink
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LoginIcon from '@mui/icons-material/Login';
import { loginAction } from './actions';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        const formData = new FormData(event.currentTarget);
        
        const result = await loginAction(formData);

        if (result?.error) {
            setErrorMsg('Email atau password salah.');
            setLoading(false); 
        } 
    };

    return (
        <Box 
            sx={{ 
                minHeight: '100vh', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                bgcolor: '#f4f6f8' 
            }}
        >
            <Paper 
                elevation={3} 
                sx={{ 
                    p: 4, 
                    width: '100%', 
                    maxWidth: 400, 
                    borderRadius: 2,
                    textAlign: 'center'
                }}
            >
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h5" fontWeight="bold" color="primary">
                       Tree Family App
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Masuk untuk mengelola data keluarga
                    </Typography>
                </Box>

                {errorMsg && (
                    <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
                        {errorMsg}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        name="email" 
                        label="Email Address"
                        type="email"
                        fullWidth
                        margin="normal"
                        required
                        disabled={loading}
                    />

                    <TextField
                        name="password"
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        fullWidth
                        margin="normal"
                        required
                        disabled={loading}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword(!showPassword)}
                                        edge="end"
                                    >
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading}
                        startIcon={!loading && <LoginIcon />}
                        sx={{ mt: 3, mb: 2, height: 48, fontWeight: 'bold' }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                    </Button>

                    <Box sx={{ mt: 2 }}>
                         <Typography variant="body2" color="text.secondary">
                            Belum punya akun?{' '}
                            <MuiLink href="/register" underline="hover" sx={{ cursor: 'pointer', fontWeight: 600 }}>
                                Daftar di sini
                            </MuiLink>
                        </Typography>
                    </Box>
                </form>
            </Paper>
        </Box>
    );
}