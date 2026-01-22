'use client';

import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Avatar,
    Typography,
    Chip,
    IconButton,
    Box,
    TablePagination,
    Tooltip
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { Delete } from '@mui/icons-material';
import { UserRoleData } from '@/components/commons/modal/ModalEdit';

interface TableRolesProps {
    data: UserRoleData[];
    totalCount: number;
    page: number;
    rowsPerPage: number;
    onPageChange: (event: unknown, newPage: number) => void;
    onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onEdit: (user: UserRoleData) => void;
    onDelete: (userId: string) => void;
    loading?: boolean;
}

const getRoleColor = (role: string) => {
    switch (role) {
        case 'superadmin': return 'error';
        case 'admin': return 'primary';
        case 'branch_manager': return 'info';
        case 'member': return 'default';
        default: return 'default';
    }
};

const getRoleLabel = (role: string) => {
    switch (role) {
        case 'superadmin': return 'Super Admin';
        case 'admin': return 'Family Admin';
        case 'branch_manager': return 'Branch Manager';
        case 'member': return 'Member';
        default: return role;
    }
};

const TableRoles: React.FC<TableRolesProps> = ({
    data,
    totalCount,
    page,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange,
    onEdit,
    onDelete,
    loading = false
}) => {
    return (
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 2, boxShadow: 2 }}>
            <TableContainer sx={{ maxHeight: 600 }}>
                <Table stickyHeader aria-label="sticky table">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>User</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Email</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Role</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Aksi</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                                    Loading data...
                                </TableCell>
                            </TableRow>
                        ) : data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                                    Tidak ada data user.
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((user) => (
                                <TableRow hover role="checkbox" tabIndex={-1} key={user.userId}>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                                                {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight="bold">
                                                    {user.firstName} {user.lastName}
                                                </Typography>
                                                {!user.firstName && <Typography variant="caption" color="text.secondary">Belum terhubung ke profil</Typography>}
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={getRoleLabel(user.currentRole)} 
                                            color={getRoleColor(user.currentRole) as any}
                                            size="small"
                                            variant="outlined"
                                            sx={{ fontWeight: 500 }}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit Role">
                                            <IconButton onClick={() => onEdit(user)} color="primary" size="small">
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Hapus User">
                                            <IconButton onClick={() => onDelete(user.userId)} color="error" size="small"><Delete /></IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={totalCount}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={onPageChange}
                onRowsPerPageChange={onRowsPerPageChange}
            />
        </Paper>
    );
};

export default TableRoles;