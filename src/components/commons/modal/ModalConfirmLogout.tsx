'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box, 
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'; 
interface ConfirmLogoutModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ModalConfirmLogout: React.FC<ConfirmLogoutModalProps> = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent
        sx={{
          textAlign: 'center',
          backgroundColor: '#fdecea', 
          border: '2px solid #f44336', 
          borderRadius: '8px',
          p: 4,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <WarningAmberRoundedIcon sx={{ fontSize: '50px', color: '#f44336' }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#f44336', mb: 1 }}>
          Konfirmasi Keluar
        </Typography>
        <Typography variant="body2" sx={{ color: '#d32f2f', mb: 3 }}>
          Apakah Anda yakin ingin keluar dari aplikasi?
        </Typography>
        <DialogActions sx={{ justifyContent: 'center', p: 0 }}> 
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              color: '#5f6368',
              backgroundColor: '#ffffff',
              borderColor: '#d9d9d9',
              mr: 2, 
              borderRadius: '8px',
              px: 3,
              py: 1,
              fontWeight: 'bold',
              '&:hover': {
                borderColor: '#a0a0a0', 
                backgroundColor: '#f0f0f0', 
              },
            }}
          >
            Batal
          </Button>
          <Button
            onClick={onConfirm}
            variant="contained"
            sx={{
              backgroundColor: '#f44336',
              color: '#ffffff',
              borderRadius: '8px',
              px: 3,
              py: 1,
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#d32f2f', 
              },
            }}
          >
            Keluar
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
};

export default ModalConfirmLogout;