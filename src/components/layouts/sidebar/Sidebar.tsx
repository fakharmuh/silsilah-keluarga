'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation'; // Ambil dari navigation
import { usePathname as useNextPathname, useRouter as useNextRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    Divider,
    Box,
    useMediaQuery,
    useTheme,
    ListSubheader,
    Skeleton
} from '@mui/material';

// Icons Import
import HomeIcon from '@mui/icons-material/Home';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ContactsIcon from '@mui/icons-material/Contacts';
import BarChartIcon from '@mui/icons-material/BarChart';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import LogoutIcon from '@mui/icons-material/Logout';

// Components & Libs
import ModalConfirmLogout from '@/components/commons/modal/ModalConfirmLogout';
import ModalSuccess from '@/components/commons/modal/ModalSuccess';
import { signOutAction } from '@/app/(auth)/login/actions';
import { supabase } from '@/lib/supabaseClient'; // Pastikan import ini benar

const drawerWidth = 240;

interface SidebarProps {
    open: boolean;
    onClose: () => void;
}

// --- KONFIGURASI MENU & HAK AKSES ---
// Definisi Role: 'superadmin', 'admin', 'branch_manager', 'member'

const MENU_CONFIG = [
    {
        header: 'Menu Utama',
        items: [
            { 
                label: 'Dashboard', 
                icon: <HomeIcon />, 
                path: '/dashboard', 
                allowedRoles: ['superadmin', 'admin', 'branch_manager', 'member'] 
            },
            { 
                label: 'Pohon Keluarga', 
                icon: <AccountTreeIcon />, 
                path: '/family-tree', 
                allowedRoles: ['superadmin', 'admin', 'branch_manager', 'member'] 
            },
            { 
                label: 'Direktori', 
                icon: <ContactsIcon />, 
                path: '/directory', 
                allowedRoles: ['superadmin', 'admin', 'branch_manager', 'member'] 
            },
            { 
                label: 'Statistik', 
                icon: <BarChartIcon />, 
                path: '/statistics', 
                allowedRoles: ['superadmin', 'admin', 'branch_manager', 'member'] 
            },
        ]
    },
    {
        header: 'Admin Area',
        items: [
            { 
                label: 'Manajemen User', 
                icon: <ManageAccountsIcon />, 
                path: '/roles', 
                allowedRoles: ['superadmin'] // KHUSUS Superadmin
            },
            { 
                label: 'Undang Keluarga', 
                icon: <PersonAddIcon />, 
                path: '/invite-family', 
                allowedRoles: ['superadmin', 'admin'] 
            },
            { 
                label: 'Verifikasi Data', 
                icon: <VerifiedUserIcon />, 
                path: '/verification', 
                allowedRoles: ['superadmin', 'admin'] 
            },
        ]
    }
];

export default function Sidebar({ open, onClose }: SidebarProps) {
    const pathname = useNextPathname();
    const router = useNextRouter();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    // State
    const [openLogoutModal, setOpenLogoutModal] = useState(false);
    const [openSuccessModal, setOpenSuccessModal] = useState(false);
    
    // State untuk Role Logic
    const [userRole, setUserRole] = useState<string | null>(null);
    const [loadingRole, setLoadingRole] = useState(true);

    // 1. Fetch User Role saat Sidebar dimount
    useEffect(() => {
        const fetchUserRole = async () => {
            try {
                // Ambil session user
                const { data: { user } } = await supabase.auth.getUser();
                
                if (user) {
                    // Ambil role dari tabel user_profiles
                    const { data: profile } = await supabase
                        .from('user_profiles')
                        .select('role')
                        .eq('id', user.id)
                        .single();
                    
                    if (profile) {
                        setUserRole(profile.role); // misal: 'superadmin'
                    }
                }
            } catch (error) {
                console.error("Gagal memuat role sidebar:", error);
            } finally {
                setLoadingRole(false);
            }
        };

        fetchUserRole();
    }, []);

    // 2. Auto close sidebar on mobile route change
    useEffect(() => {
        if (isMobile && open) {
            onClose();
        }
    }, [pathname, isMobile]); 

    // --- LOGOUT LOGIC ---
    const handleConfirmLogout = async () => {
        setOpenLogoutModal(false);
        try {
            await signOutAction();
            setOpenSuccessModal(true);
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    const handleCloseSuccessModal = () => {
        setOpenSuccessModal(false);
        router.push('/login');
    };

    // --- RENDER ITEM HELPER ---
    const renderMenuItem = (item: any) => {
        const isActive = pathname === item.path;
        
        // LOGIC FILTERING:
        // Jika role belum loading DAN role user tidak ada di daftar allowedRoles, jangan render
        if (!loadingRole && userRole && !item.allowedRoles.includes(userRole)) {
            return null;
        }

        return (
            <ListItemButton
                key={item.path}
                component={Link}
                href={item.path}
                selected={isActive}
                sx={{
                    mb: 0.5,
                    mx: 1,
                    borderRadius: '8px',
                    '&.Mui-selected': {
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        '& .MuiListItemIcon-root': {
                            color: 'primary.contrastText',
                        },
                        '&:hover': {
                            bgcolor: 'primary.dark',
                        },
                    },
                    '&:not(.Mui-selected):hover': {
                        bgcolor: 'action.hover',
                    },
                }}
            >
                <ListItemIcon
                    sx={{
                        minWidth: 36,
                        color: isActive ? 'inherit' : 'text.secondary',
                    }}
                >
                    {item.icon}
                </ListItemIcon>
                <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                        fontSize: 14,
                        fontWeight: isActive ? 600 : 400,
                    }}
                />
            </ListItemButton>
        );
    };

    return (
        <>
            <Drawer
                variant={isMobile ? 'temporary' : 'persistent'}
                open={open}
                onClose={onClose}
                sx={{
                    width: open ? drawerWidth : 0,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        borderRight: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                    },
                }}
            >
                {/* LOGO AREA */}
                <Toolbar sx={{ display: 'flex', alignItems: 'center', px: 2, height: 64 }}>
                    <Typography variant="h6" fontWeight="bold" color="primary">
                        Family Tree App
                    </Typography>
                </Toolbar>
                <Divider />

                {/* LOADING STATE (Skeleton jika role belum ke-load) */}
                {loadingRole ? (
                    <Box sx={{ p: 2 }}>
                        <Skeleton variant="rectangular" height={40} sx={{ mb: 1, borderRadius: 1 }} />
                        <Skeleton variant="rectangular" height={40} sx={{ mb: 1, borderRadius: 1 }} />
                        <Skeleton variant="rectangular" height={40} sx={{ mb: 1, borderRadius: 1 }} />
                    </Box>
                ) : (
                    /* RENDER MENU LOOP */
                    MENU_CONFIG.map((section, index) => {
                        // Cek apakah section ini punya setidaknya satu item yang boleh dilihat user
                        // Kalau semua item di section ini hidden, sembunyikan juga headernya
                        const visibleItems = section.items.filter(item => 
                            userRole && item.allowedRoles.includes(userRole)
                        );

                        if (visibleItems.length === 0) return null;

                        return (
                            <List 
                                key={index} 
                                subheader={<ListSubheader>{section.header}</ListSubheader>}
                            >
                                {section.items.map((item) => renderMenuItem(item))}
                            </List>
                        );
                    })
                )}

                {/* SPACER */}
                <Box sx={{ flexGrow: 1 }} />
                <Divider />

                {/* LOGOUT BUTTON */}
                <Box sx={{ p: 2 }}>
                    <ListItemButton
                        sx={{
                            minHeight: 48,
                            justifyContent: open ? 'initial' : 'center',
                            px: 2.5,
                            color: 'error.main',
                            borderRadius: '8px',
                            '&:hover': { bgcolor: '#ffebee' }
                        }}
                        onClick={() => setOpenLogoutModal(true)}
                    >
                        <ListItemIcon
                            sx={{
                                minWidth: 0,
                                mr: open ? 3 : 'auto',
                                justifyContent: 'center',
                                color: 'inherit'
                            }}
                        >
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText primary="Sign Out" sx={{ opacity: open ? 1 : 0 }} />
                    </ListItemButton>
                </Box>
            </Drawer>

            {/* MODALS */}
            <ModalConfirmLogout
                open={openLogoutModal}
                onClose={() => setOpenLogoutModal(false)}
                onConfirm={handleConfirmLogout}
            />
            <ModalSuccess
                open={openSuccessModal}
                onClose={handleCloseSuccessModal}
                title="Logout Berhasil"
                message="Sampai jumpa lagi!"
            />
        </>
    );
}