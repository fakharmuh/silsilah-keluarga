import React from 'react';
import { Card, CardContent, CardHeader, Typography, CardProps } from '@mui/material'; 

interface MainCardProps extends CardProps { 
    children: React.ReactNode;
    title?: string;
    subtitle?: string;
    mb?: number; 
}

const MainCard: React.FC<MainCardProps> = ({ children, title, subtitle, mb, ...other }) => {
    return (
        <Card sx={{ mb: mb || 7 }} {...other}>
            {(title || subtitle) && (
                <CardHeader
                    title={
                        title && (
                            <Typography variant="h6" component="div" fontWeight="bold">
                                {title}
                            </Typography>
                        )
                    }
                    subheader={
                        subtitle && (
                            <Typography variant="subtitle2" color="textSecondary">
                                {subtitle}
                            </Typography>
                        )
                    }
                    sx={{ pb: 0 }}
                />
            )}
            <CardContent sx={{ pt: title || subtitle ? 0 : 2 }}>
                {children}
            </CardContent>
        </Card>
    );
};

export default MainCard;
