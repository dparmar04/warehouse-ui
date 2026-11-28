import React, { useState, useEffect } from 'react';
import { LoadPalletPayload } from '../api/warehouse';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';

interface LoadPalletDialogProps {
  isOpen: boolean;
  initialDestination?: string;
  onClose: () => void;
  onSubmit: (payload: LoadPalletPayload) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
}

export const LoadPalletDialog: React.FC<LoadPalletDialogProps> = ({
  isOpen,
  initialDestination = 'B1',
  onClose,
  onSubmit,
  isLoading,
  errorMessage,
}) => {
  const [palletNumber, setPalletNumber] = useState('');
  const [barcode, setBarcode] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState<number>(10);
  const [destination, setDestination] = useState(initialDestination);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (initialDestination && initialDestination !== 'A1') {
      setDestination(initialDestination);
    }
  }, [initialDestination]);

  const columns = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];
  const storageLocations: string[] = [];
  for (const r of rows) {
    for (const c of columns) {
      const code = `${c}${r}`;
      if (code !== 'A1') storageLocations.push(code);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanPalletNumber = palletNumber.trim();
    const cleanBarcode = barcode.trim();
    const cleanItemName = itemName.trim();
    const cleanDestination = destination.trim().toUpperCase();

    if (!cleanPalletNumber) {
      setValidationError('Pallet number is required.');
      return;
    }
    if (!cleanBarcode) {
      setValidationError('Barcode is required.');
      return;
    }
    if (!cleanItemName) {
      setValidationError('Item/Product name is required.');
      return;
    }
    if (!quantity || quantity <= 0) {
      setValidationError('Quantity must be greater than 0.');
      return;
    }
    if (cleanDestination === 'A1') {
      setValidationError('Transfer point A1 cannot be chosen as a storage destination.');
      return;
    }

    try {
      await onSubmit({
        pallet_number: cleanPalletNumber,
        barcode: cleanBarcode,
        item_name: cleanItemName,
        quantity: Number(quantity),
        destination: cleanDestination,
      });
      setPalletNumber('');
      setBarcode('');
      setItemName('');
      setQuantity(10);
      onClose();
    } catch {
      // Backend error passed via prop
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: { sx: { borderRadius: 3, p: 0.5 } },
      }}
      aria-labelledby="modal-title"
    >
      <DialogTitle id="modal-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #f1f5f9' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ArrowDownwardRoundedIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a' }}>
            Load Pallet (Palletize & Shuttle Transfer)
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" className="btn-icon" aria-label="Close dialog">
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.25, pt: 2.5 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Represents palletization at transfer point A1 followed by automatic shuttle transfer to destination cell.
          </Typography>

          {(validationError || errorMessage) && (
            <Alert severity="error" className="alert-error" sx={{ borderRadius: 2 }}>
              {validationError || errorMessage}
            </Alert>
          )}

          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              Destination Storage Location
            </Typography>
            <select
              id="destination-select"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="input-field"
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.95rem',
                backgroundColor: '#ffffff',
              }}
            >
              {storageLocations.map((code) => (
                <option key={code} value={code}>
                  Location {code}
                </option>
              ))}
            </select>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                Pallet Number
              </Typography>
              <input
                id="pallet-number-input"
                type="text"
                placeholder="e.g. PAL-2045"
                value={palletNumber}
                onChange={(e) => setPalletNumber(e.target.value)}
                className="input-field"
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
            </Box>

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                Barcode
              </Typography>
              <input
                id="barcode-input"
                type="text"
                placeholder="e.g. BC-2045"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="input-field"
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
            </Box>
          </Box>

          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              Item / Product Name
            </Typography>
            <input
              id="item-name-input"
              type="text"
              placeholder="e.g. Industrial Solar Inverters"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="input-field"
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.95rem',
              }}
            />
          </Box>

          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              Quantity (Units)
            </Typography>
            <input
              id="quantity-input"
              type="number"
              min={1}
              max={100000}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
              className="input-field"
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.95rem',
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, borderTop: '1px solid #f1f5f9' }}>
          <Button onClick={onClose} disabled={isLoading} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={isLoading}
            className="btn btn-primary"
            sx={{ fontWeight: 700, px: 3, py: 1 }}
          >
            {isLoading ? 'Transferring Pallet...' : 'Submit Load Operation'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
