'use client';

import React, { useState, useEffect } from 'react';
import {
    AppBar,
    Toolbar,
    IconButton,
    Avatar,
    Box,
    Typography,
    Popover,
    ListItemIcon,
    useTheme,
    useMediaQuery,
    Badge,
    Autocomplete,
    TextField,
    InputAdornment,
} from '@mui/material';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SearchIcon from '@mui/icons-material/Search';

// Components & Actions
import ModalConfirmLogout from '@/components/commons/modal/ModalConfirmLogout';
import ModalSuccess from '@/components/commons/modal/ModalSuccess';
import { signOutAction } from '@/app/(auth)/login/actions';
import { supabase } from '@/lib/supabaseClient'; 

const drawerWidth = 240;

interface NavbarProps {
    onMenuClick: () => void;
    sidebarOpen: boolean;
}

const DUMMY_SEARCH_RESULTS = [
    { label: 'Budi Santoso', type: 'Ayah' },
    { label: 'Siti Aminah', type: 'Ibu' },
    { label: 'Doni Santoso', type: 'Anak' },
];

const Navbar: React.FC<NavbarProps> = ({ onMenuClick, sidebarOpen }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    // --- STATE ---
    const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
    const [logoutConfirm, setLogoutConfirm] = useState(false);
    const [successModal, setSuccessModal] = useState(false);

    // User Data
    const [userName, setUserName] = useState<string>('Loading...');
    const [profilePictureUrl, setProfilePictureUrl] = useState<string>('');

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    const meta = user.user_metadata;
                    
                    let displayName = user.email;
                    
                    if (meta && meta.first_name) {
                        displayName = `${meta.first_name} ${meta.last_name || ''}`;
                    }

                    setUserName(displayName as string);

                } else {
                    setUserName('Guest');
                }
            } catch (error) {
                console.error('Error fetching user:', error);
                setUserName('Guest');
            }
        };

        fetchUserData();
    }, []);

    // --- HANDLERS ---
    const handleLogoutClick = () => {
        setProfileAnchor(null);
        setLogoutConfirm(true);
    };

    const onLogoutConfirm = async () => {
        try {
            await signOutAction();
            setLogoutConfirm(false);
            setSuccessModal(true);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <AppBar
            position="fixed"
            elevation={0}
            color="inherit"
            sx={{
                transition: theme.transitions.create(['margin', 'width'], {
                    easing: theme.transitions.easing.sharp,
                    duration: theme.transitions.duration.leavingScreen,
                }),
                ...(sidebarOpen && !isMobile && {
                    width: `calc(100% - ${drawerWidth}px)`,
                    ml: `${drawerWidth}px`,
                    transition: theme.transitions.create(['margin', 'width'], {
                        easing: theme.transitions.easing.easeOut,
                        duration: theme.transitions.duration.enteringScreen,
                    }),
                }),
                height: 64,
                justifyContent: 'center',
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#fff',
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>

                {/* 1. KIRI: Menu & Search */}
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, gap: 2 }}>
                    <IconButton
                        edge="start"
                        onClick={onMenuClick}
                        sx={{
                            backgroundColor: '#f5f5f5',
                            p: 1,
                            borderRadius: '4px',
                            '&:hover': { backgroundColor: '#f0f0f0' },
                        }}
                    >
                        <MenuIcon fontSize="medium" />
                    </IconButton>

                    <Autocomplete
                        freeSolo
                        id="global-search"
                        disableClearable
                        options={DUMMY_SEARCH_RESULTS}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                placeholder="Cari keluarga..."
                                size="small"
                                InputProps={{
                                    ...params.InputProps,
                                    type: 'search',
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon color="action" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                    sx: {
                                        borderRadius: 2,
                                        bgcolor: '#f8fafc',
                                        fontSize: '0.875rem',
                                        borderColor: 'gray.700',
                                    }
                                }}
                            />
                        )}
                        sx={{
                            width: '100%',
                            maxWidth: 300,
                            display: { xs: 'none', sm: 'block' }
                        }}
                    />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

                    <IconButton
                        size="small"
                        sx={{
                            color: 'action.active',
                            '&:hover': {
                                backgroundColor: '#FFECDB',
                            },
                        }}
                    >
                        <Badge badgeContent={3} color="error">
                            <NotificationsIcon
                                sx={{
                                    color: '#ffffff',
                                    stroke: '#5f6368',
                                    strokeWidth: 1.2,
                                    fontSize: '1.6rem'
                                }}
                            />
                        </Badge>
                    </IconButton>

                    <Box
                        onClick={(e) => setProfileAnchor(e.currentTarget)}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            borderRadius: '5px',
                            px: 1.5,
                            py: 0.5,
                            cursor: 'pointer',
                            transition: 'background-color 0.2s',
                            border: '1px solid transparent',
                            '&:hover': {
                                backgroundColor: '#FFECDB',
                            },
                        }}
                    >
                        <Typography
                            variant="body2"
                            fontWeight="700"
                            sx={{ display: { xs: 'none', sm: 'block' } }}
                        >
                            {userName}
                        </Typography>
                        <Avatar
                            src={profilePictureUrl}
                            alt={userName}
                            sx={{
                                width: 32,
                                height: 32,
                                border: '1px solid #e2e8f0',
                                bgcolor: 'primary.main',
                                fontSize: '0.9rem'
                            }}
                        >
                            {userName.charAt(0)}
                        </Avatar>
                    </Box>

                    {/* POPOVER MENU */}
                    <Popover
                        open={Boolean(profileAnchor)}
                        anchorEl={profileAnchor}
                        onClose={() => setProfileAnchor(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        PaperProps={{
                            sx: {
                                p: 1,
                                mt: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                minWidth: 140,
                                borderRadius: '8px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                border: '1px solid #e2e8f0'
                            },
                        }}
                    >
                        <Box
                            onClick={handleLogoutClick}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                py: 1,
                                px: 1.5,
                                borderRadius: '6px',
                                '&:hover': {
                                    backgroundColor: '#ffebee',
                                },
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 32, color: 'error.main' }}>
                                <LogoutIcon fontSize="small" />
                            </ListItemIcon>
                            <Typography variant="body2" color="error.main" fontWeight="600">
                                Sign Out
                            </Typography>
                        </Box>
                    </Popover>
                </Box>
            </Toolbar>

            <ModalConfirmLogout
                open={logoutConfirm}
                onClose={() => setLogoutConfirm(false)}
                onConfirm={onLogoutConfirm}
            />

            <ModalSuccess
                open={successModal}
                onClose={() => setSuccessModal(false)}
                title="Logout Sukses"
                message="Anda telah keluar dari aplikasi."
            />
        </AppBar>
    );
};

export default Navbar;