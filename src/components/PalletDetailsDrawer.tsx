import React from 'react';
import { LocationCell } from '../types';
import { useAuth } from '../context/AuthContext';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';

interface PalletDetailsDrawerProps {
  location: LocationCell | null;
  onClose: () => void;
  onUnload: (locationCode: string) => void;
  onLoadIntoCell: (locationCode: string) => void;
}

export const PalletDetailsDrawer: React.FC<PalletDetailsDrawerProps> = ({
  location,
  onClose,
  onUnload,
  onLoadIntoCell,
}) => {
  const { canOperateStock } = useAuth();

  if (!location) return null;

  const isTransfer = location.is_transfer_point;
  const isOccupied = location.is_occupied;
  const pallet = location.pallet;

  const formatDate = (isoString?: string) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <Drawer
      anchor="right"
      open={Boolean(location)}
      onClose={onClose}
      slotProps={{
        paper: {
          className: 'drawer-content',
          sx: {
            width: { xs: '100%', sm: 440 },
            p: 0,
            borderLeft: '1px solid #e2e8f0',
          },
        },
      }}
    >
      <Box sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#f8fafc' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a' }}>
            Location {location.code}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {isTransfer ? 'Designated Transfer Point (A1)' : isOccupied ? 'Occupied Storage Location' : 'Free Storage Location'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" className="btn-icon" aria-label="Close details panel">
          <CloseRoundedIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {isTransfer ? (
          <Box sx={{ p: 2.5, bgcolor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e3a8a', mb: 1 }}>
              Transfer Point Details
            </Typography>
            <Typography variant="body2" sx={{ color: '#1e40af', lineHeight: 1.6 }}>
              Location <strong>A1</strong> is the designated transient transfer point where pallets enter and leave the warehouse. Pallets are staged here prior to shuttle storage and returned here upon unload.
            </Typography>
          </Box>
        ) : isOccupied && pallet ? (
          <>
            <Box sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                Item / Product Name
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
                <Inventory2OutlinedIcon color="primary" />
                <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>
                  {pallet.item_name}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  Pallet Number
                </Typography>
                <Typography sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)', mt: 0.5 }}>
                  {pallet.pallet_number}
                </Typography>
              </Box>

              <Box sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  Quantity
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: '#0f172a', mt: 0.5 }}>
                  {pallet.quantity} <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#64748b' }}>units</span>
                </Typography>
              </Box>
            </Box>

            <Box sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                Barcode
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <QrCode2RoundedIcon color="action" />
                <Typography sx={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                  {pallet.barcode}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                Loaded Timestamp
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <AccessTimeRoundedIcon color="action" fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatDate(pallet.loaded_at)}
                </Typography>
              </Box>
            </Box>

            {pallet.loaded_by_username && (
              <Box sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
                  Operator / Loaded By
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <PersonOutlineRoundedIcon color="action" fontSize="small" />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {pallet.loaded_by_username}
                  </Typography>
                </Box>
              </Box>
            )}
          </>
        ) : (
          <Box sx={{ p: 3, textAlign: 'center', bgcolor: '#f8fafc', borderRadius: 2, border: '1px dashed #cbd5e1' }}>
            <Typography sx={{ fontWeight: 700, color: '#475569', mb: 0.5 }}>Location is Free</Typography>
            <Typography variant="body2" color="text.secondary">
              This storage coordinate is available to receive inventory.
            </Typography>
          </Box>
        )}
      </Box>

      {canOperateStock && !isTransfer && (
        <Box sx={{ p: 2.5, borderTop: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
          {isOccupied ? (
            <Button
              fullWidth
              variant="contained"
              color="error"
              size="large"
              startIcon={<ArrowUpwardRoundedIcon />}
              onClick={() => onUnload(location.code)}
              sx={{ py: 1.25, fontWeight: 700 }}
            >
              Unload Pallet to A1
            </Button>
          ) : (
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              startIcon={<ArrowDownwardRoundedIcon />}
              onClick={() => onLoadIntoCell(location.code)}
              sx={{ py: 1.25, fontWeight: 700 }}
            >
              Load Pallet into {location.code}
            </Button>
          )}
        </Box>
      )}
    </Drawer>
  );
};
