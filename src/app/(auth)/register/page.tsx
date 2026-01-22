'use client';

import React, { useState } from 'react';
import {
    Box, Button, TextField, Typography, InputAdornment, IconButton,
    Paper, Alert, CircularProgress, Link as MuiLink,
    FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';

import Grid2 from '@mui/material/Grid'; 

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VpnKeyIcon from '@mui/icons-material/VpnKey'; 
import { registerAction } from './actions';

export default function RegisterPage() {
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        const formData = new FormData(event.currentTarget);
        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        if (password !== confirmPassword) {
            setErrorMsg('Password tidak sama.');
            setLoading(false);
            return;
        }

        const result = await registerAction(formData);

        if (result?.error) {
            setErrorMsg(result.error);
            setLoading(false);
        } else if (result?.success) {
            setSuccess(true);
            setLoading(false);
        }
    };

    if (success) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f4f6f8', p: 4 }}>
                <Paper elevation={3} sx={{ p: 5, width: '100%', maxWidth: 500, borderRadius: 2, textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ mb: 2 }}>📧</Typography>
                    <Typography variant="h5" fontWeight="bold" gutterBottom>
                        Cek Email Anda
                    </Typography>
                    <Typography color="text.secondary" paragraph>
                        Kami telah mengirimkan link konfirmasi ke email yang Anda daftarkan.
                        Silakan klik link tersebut untuk mengaktifkan akun.
                    </Typography>
                    <Typography variant="caption" color="error" sx={{ display: 'block', mb: 3 }}>
                        *Jika menggunakan email palsu, Anda tidak akan bisa masuk.
                    </Typography>
                    
                    <Button component={MuiLink} href="/login" variant="outlined">
                        Kembali ke Login
                    </Button>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f4f6f8', py: 4 }}>
            <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 600, borderRadius: 2 }}>
                <Box sx={{ mb: 3, textAlign: 'center' }}>
                    <Typography variant="h5" fontWeight="bold" color="primary">
                        Daftar Akun Baru
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Isi data diri Anda untuk memulai pohon keluarga.
                    </Typography>
                </Box>

                {errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}

                <form onSubmit={handleSubmit}>
                    <Grid2 container spacing={2}>

                        <Grid2 size={{ xs: 12 }}>
                            <Alert severity="info" sx={{ mb: 2 }}>
                                Aplikasi ini khusus internal. Masukkan kode akses keluarga.
                            </Alert>
                            <TextField
                                name="familyToken"
                                label="Kode Rahasia Keluarga"
                                fullWidth
                                required
                                disabled={loading}
                                placeholder="Masukkan kode rahasia..."
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <VpnKeyIcon color="primary" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid2>
                        
                        <Grid2 size={{ xs: 12 }}><hr style={{borderTop: '1px dashed #ccc'}} /></Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="firstName" label="Nama Depan" fullWidth required disabled={loading} />
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="lastName" label="Nama Belakang" fullWidth disabled={loading} />
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="nickname" label="Nama Panggilan" fullWidth disabled={loading} />
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <FormControl fullWidth>
                                <InputLabel id="gender-label">Jenis Kelamin</InputLabel>
                                <Select labelId="gender-label" name="gender" label="Jenis Kelamin" defaultValue="Male" disabled={loading}>
                                    <MenuItem value="Male">Laki-laki</MenuItem>
                                    <MenuItem value="Female">Perempuan</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid2>

                        <Grid2 size={{ xs: 12 }}>
                            <TextField
                                name="birthDate"
                                label="Tanggal Lahir"
                                type="date"
                                fullWidth
                                required
                                disabled={loading}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid2>

                        <Grid2 size={{ xs: 12 }}>
                            <TextField name="email" label="Email Address" type="email" fullWidth required disabled={loading} />
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="password" label="Password" type={showPassword ? 'text' : 'password'} fullWidth required disabled={loading}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid2>
                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="confirmPassword" label="Konfirmasi Password" type="password" fullWidth required disabled={loading} />
                        </Grid2>

                    </Grid2>

                    <Button
                        type="submit" fullWidth variant="contained" size="large" disabled={loading}
                        startIcon={!loading && <PersonAddIcon />}
                        sx={{ mt: 3, mb: 2, height: 48, fontWeight: 'bold' }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Buat Akun & Pohon'}
                    </Button>

                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            Sudah punya akun?{' '}
                            <MuiLink href="/login" underline="hover" sx={{ cursor: 'pointer', fontWeight: 600 }}>
                                Login di sini
                            </MuiLink>
                        </Typography>
                    </Box>
                </form>
            </Paper>
        </Box>
    );
}