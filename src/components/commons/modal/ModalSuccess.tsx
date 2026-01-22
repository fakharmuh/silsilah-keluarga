'use client';

import React from 'react';
import { Dialog, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

interface ModalSuccessProps {
  open: boolean;
  onClose: () => void;
  title?: string; 
  message?: string; 
}

const ModalSuccess: React.FC<ModalSuccessProps> = ({ open, onClose, title, message }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent
        sx={{
          textAlign: 'center',
          backgroundColor: '#f2f8fa', 
          border: '2px solid #b2d8de', 
          borderRadius: '8px',
          p: 4,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <CheckCircleOutlineIcon
            sx={{
              fontSize: '50px',
              color: '#5cb3b8',
            }}
          />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#5cb3b8', mb: 1 }}>
          {title || "Sukses!"}
        </Typography>
        <Typography variant="body2" sx={{ color: '#83c1c7', mb: 3 }}>
          {message || "Aksi Berhasil"}
        </Typography>
        <DialogActions sx={{ justifyContent: 'center', p: 0 }}> 
          <Button
            onClick={onClose}
            variant="contained"
            sx={{
              backgroundColor: '#5cb3b8',
              color: '#ffffff',
              borderRadius: '8px',
              px: 3, 
              py: 1, 
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#4a9c9f',
              },
            }}
          >
            Kembali
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
};

export default ModalSuccess;