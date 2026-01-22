'use client';

import React, { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, FormControl, InputLabel, Select, MenuItem,
    CircularProgress, IconButton, InputAdornment
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

interface ModalUserCreateProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: FormData) => Promise<void>;
    loading?: boolean;
}

export const ModalUserCreate: React.FC<ModalUserCreateProps> = ({ open, onClose, onSave, loading }) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white', fontWeight: 'bold' }}>
                Tambah User Baru
            </DialogTitle>
            <form action={onSave}>
                <DialogContent sx={{ pt: 3, display: 'grid', gap: 2 }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
                        <TextField name="firstName" label="Nama Depan" fullWidth required disabled={loading} />
                        <TextField name="lastName" label="Nama Belakang" fullWidth required disabled={loading} />
                    </Box>
                    <TextField name="email" label="Email" type="email" fullWidth required disabled={loading} />
                    <TextField 
                        name="password" 
                        label="Password" 
                        type={showPassword ? 'text' : 'password'} 
                        fullWidth required 
                        disabled={loading}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            )
                        }}
                    />
                    <FormControl fullWidth required>
                        <InputLabel>Role</InputLabel>
                        <Select name="role" label="Role" defaultValue="member" disabled={loading}>
                            <MenuItem value="admin">Family Admin</MenuItem>
                            <MenuItem value="branch_manager">Branch Manager</MenuItem>
                            <MenuItem value="member">Member</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={onClose} color="inherit" disabled={loading}>Batal</Button>
                    <Button type="submit" variant="contained" disabled={loading}>
                        {loading ? <CircularProgress size={24} /> : 'Buat User'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};