import React from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogContentText, 
  DialogActions, 
  Button, 
  Box 
} from '@mui/material';
import { WarningAmberRounded } from '@mui/icons-material';

interface ConfirmationModalProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
  open, 
  title, 
  message, 
  onConfirm, 
  onCancel,
  loading = false
}) => {
  return (
    <Dialog 
      open={open} 
      onClose={onCancel}
      PaperProps={{
        sx: { borderRadius: 3, padding: 1, minWidth: 320 }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2, pb: 0 }}>
        <WarningAmberRounded color="warning" sx={{ fontSize: 30 }} />
        <DialogTitle sx={{ p: 0, fontWeight: 'bold', color: 'text.primary' }}>
          {title}
        </DialogTitle>
      </Box>

      <DialogContent>
        <DialogContentText sx={{ color: 'text.secondary', mt: 1 }}>
          {message}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} color="inherit" disabled={loading}>
          Tidak / Batal
        </Button>
        <Button 
          onClick={onConfirm} 
          variant="contained" 
          color="warning" 
          disabled={loading}
          sx={{ color: 'white', fontWeight: 'bold' }} 
        >
          {loading ? 'Memproses...' : 'Ya, Hubungkan'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationModal;