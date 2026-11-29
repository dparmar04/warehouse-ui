import React, { useState, useEffect, useMemo } from 'react';
import { LoadPalletPayload } from '../api/warehouse';
import { LocationCell } from '../types';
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
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';

interface LoadPalletDialogProps {
  isOpen: boolean;
  initialDestination?: string;
  locations?: LocationCell[];
  onClose: () => void;
  onSubmit: (payload: LoadPalletPayload) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
}

export const LoadPalletDialog: React.FC<LoadPalletDialogProps> = ({
  isOpen,
  initialDestination = 'B1',
  locations = [],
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
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (initialDestination && initialDestination !== 'A1') {
      setDestination(initialDestination);
    }
  }, [initialDestination]);

  useEffect(() => {
    if (isOpen) {
      setValidationError(null);
      setSubmitError(null);
    }
  }, [isOpen]);

  const columns = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];

  // Map of location codes to cell status
  const locMap = useMemo(() => {
    const map = new Map<string, LocationCell>();
    locations.forEach((loc) => map.set(loc.code, loc));
    return map;
  }, [locations]);

  // Segment storage coordinates into Free vs Occupied (excluding A1)
  const { freeLocations, occupiedLocations, allStorageLocations } = useMemo(() => {
    const free: string[] = [];
    const occupied: string[] = [];
    const all: string[] = [];

    for (const r of rows) {
      for (const c of columns) {
        const code = `${c}${r}`;
        if (code === 'A1') continue;
        all.push(code);

        const cell = locMap.get(code);
        if (cell && cell.is_occupied) {
          occupied.push(code);
        } else {
          free.push(code);
        }
      }
    }
    return { freeLocations: free, occupiedLocations: occupied, allStorageLocations: all };
  }, [locMap]);

  // Active pallets lookup for duplicate detection
  const activePallets = useMemo(() => {
    return locations
      .filter((loc) => loc.is_occupied && loc.pallet)
      .map((loc) => ({
        locationCode: loc.code,
        palletNumber: loc.pallet!.pallet_number,
        barcode: loc.pallet!.barcode,
        itemName: loc.pallet!.item_name,
      }));
  }, [locations]);

  // Selected cell status
  const selectedCell = locMap.get(destination);
  const isSelectedOccupied = Boolean(selectedCell && selectedCell.is_occupied);
  const selectedPallet = selectedCell?.pallet;
  const firstFreeLocation = freeLocations[0] || null;

  // Real-time duplicate checking
  const duplicatePallet = useMemo(() => {
    const trimmed = palletNumber.trim().toUpperCase();
    if (!trimmed) return null;
    return activePallets.find((p) => p.palletNumber.toUpperCase() === trimmed);
  }, [palletNumber, activePallets]);

  const duplicateBarcode = useMemo(() => {
    const trimmed = barcode.trim().toUpperCase();
    if (!trimmed) return null;
    return activePallets.find((p) => p.barcode.toUpperCase() === trimmed);
  }, [barcode, activePallets]);

  // Helper to auto-generate unique pallet & barcode identifiers
  const handleAutoGenerate = () => {
    let candidatePallet = '';
    let candidateBarcode = '';
    let attempts = 0;
    do {
      const rand = Math.floor(1000 + Math.random() * 9000);
      candidatePallet = `PAL-${rand}`;
      candidateBarcode = `BC-${rand}`;
      attempts++;
    } while (
      activePallets.some(
        (p) =>
          p.palletNumber.toUpperCase() === candidatePallet ||
          p.barcode.toUpperCase() === candidateBarcode
      ) &&
      attempts < 100
    );

    setPalletNumber(candidatePallet);
    setBarcode(candidateBarcode);
    if (!itemName) {
      setItemName('Industrial Solar Inverters');
    }
    setValidationError(null);
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setSubmitError(null);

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
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        (err?.response?.data?.fields ? Object.values(err.response.data.fields).flat().join(' ') : null) ||
        err?.message ||
        'Failed to load pallet.';
      setSubmitError(detail);
    }
  };

  const displayedError = submitError || validationError || errorMessage;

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
            Represents palletization at transfer point A1 followed by automatic shuttle transfer to destination storage cell.
          </Typography>

          {displayedError && (
            <Alert severity="error" className="alert-error" sx={{ borderRadius: 2 }}>
              {displayedError}
            </Alert>
          )}

          {/* Destination Location Dropdown with Occupancy Indicators */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                Destination Storage Location
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.75rem' }}>
                {freeLocations.length} free · {occupiedLocations.length} occupied
              </Typography>
            </Box>

            <select
              id="destination-select"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                setValidationError(null);
                setSubmitError(null);
              }}
              className="input-field"
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: isSelectedOccupied ? '2px solid #ef4444' : '1px solid #cbd5e1',
                fontSize: '0.95rem',
                backgroundColor: isSelectedOccupied ? '#fef2f2' : '#ffffff',
                color: isSelectedOccupied ? '#991b1b' : '#0f172a',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {locations.length > 0 ? (
                <>
                  <optgroup label={`🟢 AVAILABLE FREE LOCATIONS (${freeLocations.length})`}>
                    {freeLocations.map((code) => (
                      <option
                        key={code}
                        value={code}
                        style={{ color: '#166534', fontWeight: 600, backgroundColor: '#ffffff' }}
                      >
                        Location {code} — [FREE] Available
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`🔴 OCCUPIED LOCATIONS (${occupiedLocations.length})`}>
                    {occupiedLocations.map((code) => {
                      const p = locMap.get(code)?.pallet;
                      const pDesc = p ? ` (${p.pallet_number} · ${p.item_name})` : '';
                      return (
                        <option
                          key={code}
                          value={code}
                          style={{ color: '#991b1b', fontWeight: 500, backgroundColor: '#ffffff' }}
                        >
                          Location {code} — [OCCUPIED]{pDesc}
                        </option>
                      );
                    })}
                  </optgroup>
                </>
              ) : (
                allStorageLocations.map((code) => (
                  <option key={code} value={code}>
                    Location {code}
                  </option>
                ))
              )}
            </select>

            {/* Live Occupancy Status Banner */}
            {isSelectedOccupied ? (
              <Box
                sx={{
                  mt: 1.25,
                  p: 1.5,
                  bgcolor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                  <WarningAmberRoundedIcon sx={{ color: '#dc2626', fontSize: 20, mt: '2px', flexShrink: 0 }} />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#991b1b', lineHeight: 1.3 }}>
                      Location {destination} is already occupied!
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#b91c1c', display: 'block' }}>
                      Currently stores <strong>{selectedPallet?.pallet_number || 'Pallet'}</strong> ({selectedPallet?.item_name || 'Stock'}). Loading will fail with a 409 conflict.
                    </Typography>
                  </Box>
                </Box>
                {firstFreeLocation && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setDestination(firstFreeLocation);
                      setValidationError(null);
                      setSubmitError(null);
                    }}
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      bgcolor: '#ffffff',
                      flexShrink: 0,
                    }}
                  >
                    Switch to {firstFreeLocation} (Free)
                  </Button>
                )}
              </Box>
            ) : (
              <Box
                sx={{
                  mt: 1,
                  px: 1.5,
                  py: 0.75,
                  bgcolor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <CheckCircleOutlineRoundedIcon sx={{ color: '#16a34a', fontSize: 18 }} />
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#15803d' }}>
                  Location <strong>{destination}</strong> is free and ready to receive inventory.
                </Typography>
              </Box>
            )}
          </Box>

          {/* Quick-Generate Unique IDs helper banner */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>
              Pallet Identifiers
            </Typography>
            <Button
              size="small"
              variant="text"
              onClick={handleAutoGenerate}
              startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />}
              sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', textTransform: 'none', p: 0.5 }}
            >
              Auto-Generate Unique IDs
            </Button>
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
                onChange={(e) => {
                  setPalletNumber(e.target.value);
                  setValidationError(null);
                  setSubmitError(null);
                }}
                className="input-field"
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: duplicatePallet ? '2px solid #ef4444' : '1px solid #cbd5e1',
                  backgroundColor: duplicatePallet ? '#fef2f2' : '#ffffff',
                  fontSize: '0.95rem',
                }}
              />
              {duplicatePallet && (
                <Typography variant="caption" sx={{ color: '#dc2626', fontWeight: 600, mt: 0.5, display: 'block', fontSize: '0.72rem' }}>
                  ⚠️ Active in stock at Location {duplicatePallet.locationCode}! Must be unique.
                </Typography>
              )}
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
                onChange={(e) => {
                  setBarcode(e.target.value);
                  setValidationError(null);
                  setSubmitError(null);
                }}
                className="input-field"
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: duplicateBarcode ? '2px solid #ef4444' : '1px solid #cbd5e1',
                  backgroundColor: duplicateBarcode ? '#fef2f2' : '#ffffff',
                  fontSize: '0.95rem',
                }}
              />
              {duplicateBarcode && (
                <Typography variant="caption" sx={{ color: '#dc2626', fontWeight: 600, mt: 0.5, display: 'block', fontSize: '0.72rem' }}>
                  ⚠️ Active in stock at Location {duplicateBarcode.locationCode}! Must be unique.
                </Typography>
              )}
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
              onChange={(e) => {
                setItemName(e.target.value);
                setValidationError(null);
                setSubmitError(null);
              }}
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
              onChange={(e) => {
                setQuantity(parseInt(e.target.value, 10) || 0);
                setValidationError(null);
                setSubmitError(null);
              }}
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
