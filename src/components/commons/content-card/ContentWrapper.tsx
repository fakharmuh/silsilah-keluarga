import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

interface ContentWrapperProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
    actionButtons?: React.ReactNode; 
    searchComponent?: React.ReactNode;
    statsCards?: React.ReactNode[];
}

const ContentWrapper: React.FC<ContentWrapperProps> = ({
    children,
    title,
    subtitle,
    actionButtons,
    searchComponent,
    statsCards,
}) => {
    return (
        <Box sx={{ p: 0 }}>
            <Paper elevation={3} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: { xs: 'flex-start', md: 'center' },
                        flexDirection: { xs: 'column', md: 'row' },
                        mb: 2,
                        gap: 2
                    }}
                >
                    <Box>
                        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                            {title}
                        </Typography>
                        <Typography variant="subtitle1" color="text.secondary">
                            {subtitle}
                        </Typography>
                    </Box>
                    {actionButtons && (
                        <Box sx={{ minWidth: { xs: '100%', md: 'auto' } }}>
                            {actionButtons}
                        </Box>
                    )}
                </Box>
                {searchComponent && (
                    <Box sx={{ mb: 2 }}>
                        {searchComponent}
                    </Box>
                )}
                {statsCards && statsCards.length > 0 && (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                            gap: 2,
                            mb: 3,
                            mt: 2
                        }}
                    >
                        {statsCards}
                    </Box>
                )}
            </Paper>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                {children}
            </Paper>
        </Box>
    );
};

export default ContentWrapper;
