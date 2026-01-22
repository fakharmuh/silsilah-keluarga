'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Button, Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MainCard from '@/components/commons/main-card/MainCard';
import TableRoles from '@/components/commons/table/TableRoles';
import { ModalRoleEdit, UserRoleData } from '@/components/commons/modal/ModalEdit';
import { ModalUserCreate } from '@/components/commons/modal/ModalUserCreate'; 
import { createUserAction, deleteUserAction } from './actions';

export default function RolesPage() {
    // --- STATE ---
    const [users, setUsers] = useState<UserRoleData[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false); 
    
    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Modal States
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserRoleData | null>(null);

    // --- FETCH DATA ---
    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase.rpc('get_all_users_for_admin');
            if (error) throw error;
            if (data) {
                const mappedData: UserRoleData[] = data.map((item: any) => ({
                    userId: item.user_id,
                    email: item.email,
                    currentRole: item.role,
                    firstName: item.first_name,
                    lastName: item.last_name,
                }));
                setUsers(mappedData);
            }
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    // --- HANDLERS ---
   const handleCreateUser = async (formData: FormData) => {
        setActionLoading(true);
        const res = await createUserAction(formData);
        setActionLoading(false);

        if (res?.error) {
            alert('Gagal: ' + res.error);
        } else {
            alert('User berhasil dibuat!');
            setCreateModalOpen(false);

            setUsers([]);
            await fetchUsers(); 
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm('Apakah Anda yakin ingin menghapus user ini? Data profil juga akan terhapus.')) return;
        
        setActionLoading(true);
        const res = await deleteUserAction(userId);
        setActionLoading(false);

        if (res?.error) {
            alert('Gagal hapus: ' + res.error);
        } else {
            fetchUsers();
        }
    };

    const handleSaveRole = async (payload: { userId: string; newRole: string }) => {
        setActionLoading(true);
        try {
            const { error } = await supabase
                .from('user_profiles')
                .update({ role: payload.newRole })
                .eq('id', payload.userId);

            if (error) throw error;
            setEditModalOpen(false);
            fetchUsers();
        } catch (error: any) {
            alert('Gagal update role: ' + error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
    const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0);
    };

    const paginatedUsers = users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    return (
        <MainCard 
            title="Manajemen User & Role" 
            subtitle="Buat user baru, atur role, atau hapus akses."
        >
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button 
                    variant="contained" 
                    startIcon={<AddIcon />} 
                    onClick={() => setCreateModalOpen(true)}
                >
                    Tambah User
                </Button>
            </Box>

            <TableRoles
                data={paginatedUsers}
                totalCount={users.length}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                onEdit={(user) => { setSelectedUser(user); setEditModalOpen(true); }}
                onDelete={handleDeleteUser}
                loading={loading || actionLoading}
            />

            <ModalRoleEdit
                open={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                userData={selectedUser}
                onSave={handleSaveRole}
                loading={actionLoading}
            />

            <ModalUserCreate
                open={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onSave={handleCreateUser}
                loading={actionLoading}
            />
        </MainCard>
    );
}