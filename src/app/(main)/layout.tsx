'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/layouts/sidebar/Sidebar';
import Navbar from '@/components/layouts/navbar/Navbar';

import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Box } from '@mui/material';

const theme = createTheme({
  palette: {
    primary: {
      main: '#667EEA',
      light: '#A0AEC0',
      dark: '#5A67D8',
    },
    secondary: {
      main: '#607D8B',
    },
    background: {
      default: '#f4f6f8',
      paper: '#ffffff',
    },
    error: {
      main: '#f44336',
    },
    text: {
      primary: '#333',
      secondary: '#757575',
    },
  },
  typography: {
    
    fontFamily: [
      'var(--font-poppins)',
      'var(--font-open-sans)',
      'sans-serif',
    ].join(','),
    
  },
  components: {
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          '&.Mui-selected': {
          },
        },
      },
    },
  },
});

const drawerWidth = 240;

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <ThemeProvider theme={theme}>
      

      <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            overflowY: 'auto',
            pt: '56px',
            backgroundColor: 'background.default',
            width: {
              xs: '100%',
              md: `calc(100% - ${sidebarOpen ? drawerWidth : 0}px)`, 
            },

            transition: theme.transitions.create('width', { 
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
          }}
        >
          <Navbar onMenuClick={toggleSidebar} sidebarOpen={sidebarOpen} />

          {/* Main Content Area */}
          <Box sx={{ px: 2.5, py:3.5 }}>
              {children}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}