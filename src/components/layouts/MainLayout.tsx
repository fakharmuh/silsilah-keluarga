'use client';

import React, { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import Navbar from './navbar/Navbar'; 
import Sidebar from './sidebar/Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true); 

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <Navbar onMenuClick={handleSidebarToggle} sidebarOpen={sidebarOpen} />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${sidebarOpen ? 240 : 0}px)` }, 
          ml: { sm: sidebarOpen ? 0 : 0 }, 
          transition: 'margin 0.3s',
          bgcolor: 'background.default',
          minHeight: '100vh',
        }}
      >
        <Toolbar /> 
        
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;