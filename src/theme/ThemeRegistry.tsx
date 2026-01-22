// src/theme/ThemeRegistry.tsx (MODIFIED)
'use client';

import * as React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './Theme';
import MuiEmotionCacheProvider from './EmotionCache'; 

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <MuiEmotionCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </MuiEmotionCacheProvider>
  );
}