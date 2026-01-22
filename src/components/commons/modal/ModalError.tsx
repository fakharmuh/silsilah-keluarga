import React from 'react';
import { Dialog, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface ModalErrorProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

const ModalError = ({ open, onClose, title, message }: ModalErrorProps) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent
        sx={{
          textAlign: 'center',
          backgroundColor: '#fdecea',
          border: '2px solid #f5c6cb',
          borderRadius: '8px',
          p: 3,
        }}
      >
        <ErrorOutlineIcon
          sx={{
            fontSize: '50px',
            color: '#d32f2f',
            marginBottom: '10px',
          }}
        />
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#f44336', marginBottom: '10px' }}>
          {title || "Terjadi Kesalahan"}
        </Typography>
        <Typography variant="body2" sx={{ color: '#a94442', marginBottom: '20px' }}>
          {message || "Mohon coba lagi atau hubungi admin."}
        </Typography>
        <DialogActions sx={{ justifyContent: 'center', p: 0 }}> {/* Remove default padding */}
          <Button
            onClick={onClose}
            variant="contained"
            sx={{
              backgroundColor: '#f44336',
              color: '#ffffff',
              borderRadius: '8px',
              padding: '6px 24px',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#e02b2b', 
              },
            }}
          >
            Tutup
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
};

export default ModalError;
