'use client';

import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    CircularProgress,
    TextField,
    Typography
} from '@mui/material';
import ModalError from '@/components/commons/modal/ModalError';

const roles = [
    { value: 'superadmin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin (Family Admin)' },
    { value: 'branch_manager', label: 'Branch Manager' },
    { value: 'member', label: 'Member' },
];

export interface UserRoleData {
    userId: string;
    email: string;
    currentRole: string;
    firstName?: string;
    lastName?: string;
}

interface UpdateRolePayload {
    userId: string;
    newRole: string;
}

interface ModalRoleEditProps {
    open: boolean;
    onClose: () => void;
    userData: UserRoleData | null;
    onSave: (data: UpdateRolePayload) => Promise<void>;
    loading?: boolean;
}

export const ModalRoleEdit: React.FC<ModalRoleEditProps> = ({ open, onClose, userData, onSave, loading = false }) => {
    const { control, handleSubmit, reset, formState: { errors } } = useForm<UpdateRolePayload>({
        defaultValues: {
            userId: '',
            newRole: '',
        }
    });

    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [errorModalMessage, setErrorModalMessage] = useState('');
    const [errorModalTitle, setErrorModalTitle] = useState('');

    useEffect(() => {
        if (open && userData) {
            reset({
                userId: userData.userId,
                newRole: userData.currentRole,
            });
        }
    }, [open, userData, reset]);

    const onSubmit = async (data: UpdateRolePayload) => {
        try {
            await onSave(data);
            onClose();
        } catch (error: unknown) {
            setErrorModalTitle('Gagal Mengupdate Role');
            if (error instanceof Error) {
                setErrorModalMessage(error.message);
            } else {
                setErrorModalMessage('Terjadi kesalahan tidak terduga.');
            }
            setErrorModalOpen(true);
        }
    };

    return (
        <>
            <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ backgroundColor: "#3f51b5", color: "#fff", fontWeight: "bold" }}>
                    Edit Role User
                </DialogTitle>
                <DialogContent sx={{ py: 3, mt: 2 }}>
                    {userData && (
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle1" fontWeight="bold">
                                {userData.firstName} {userData.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {userData.email}
                            </Typography>
                        </Box>
                    )}

                    <Box sx={{ display: 'grid', gap: 2 }}>
                         {/* Hidden ID Field */}
                         <Controller
                            name="userId"
                            control={control}
                            render={({ field }) => (
                                <TextField {...field} sx={{ display: 'none' }} />
                            )}
                        />

                        <Controller
                            name="newRole"
                            control={control}
                            rules={{ required: "Role wajib dipilih" }}
                            render={({ field }) => (
                                <FormControl fullWidth error={!!errors.newRole} disabled={loading}>
                                    <InputLabel id="role-select-label">Pilih Role</InputLabel>
                                    <Select
                                        {...field}
                                        labelId="role-select-label"
                                        label="Pilih Role"
                                    >
                                        {roles.map((role) => (
                                            <MenuItem key={role.value} value={role.value}>
                                                {role.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {errors.newRole && <FormHelperText>{errors.newRole.message}</FormHelperText>}
                                </FormControl>
                            )}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: "flex-end", p: 3, pt: 0 }}>
                    <Button onClick={onClose} variant="outlined" color="secondary" disabled={loading}>
                        Batal
                    </Button>
                    <Button
                        onClick={handleSubmit(onSubmit)}
                        variant="contained"
                        sx={{ backgroundColor: "#3f51b5" }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Simpan Perubahan'}
                    </Button>
                </DialogActions>
            </Dialog>

            <ModalError
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorModalTitle}
                message={errorModalMessage}
            />
        </>
    );
};