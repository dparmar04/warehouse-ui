import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

interface UnloadConfirmDialogProps {
  isOpen: boolean;
  locationCode: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
}

export const UnloadConfirmDialog: React.FC<UnloadConfirmDialogProps> = ({
  isOpen,
  locationCode,
  onClose,
  onConfirm,
  isLoading,
  errorMessage,
}) => {
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1, color: '#dc2626' }}>
        <WarningAmberRoundedIcon color="error" />
        <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#0f172a' }}>Confirm Pallet Unload</span>
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1.5 }}>
        <Typography variant="body1" sx={{ color: '#334155' }}>
          Are you sure you want to unload storage location <strong>{locationCode}</strong>?
        </Typography>

        <Box sx={{ p: 2, bgcolor: '#fffbeb', border: '1px solid #fde68a', borderRadius: 2 }}>
          <Typography variant="body2" sx={{ color: '#92400e', lineHeight: 1.5 }}>
            The shuttle will retrieve the pallet and return it to transfer point <strong>A1</strong>, where it leaves active warehouse inventory.
          </Typography>
        </Box>

        {errorMessage && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {errorMessage}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, borderTop: '1px solid #f1f5f9' }}>
        <Button onClick={onClose} disabled={isLoading} color="inherit">
          Cancel
        </Button>
        <Button onClick={onConfirm} variant="contained" color="error" disabled={isLoading} sx={{ fontWeight: 700, px: 3 }}>
          {isLoading ? 'Unloading...' : 'Confirm Unload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
