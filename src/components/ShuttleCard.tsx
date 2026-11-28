import React from 'react';
import { ShuttleInfo } from '../types';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import PrecisionManufacturingRoundedIcon from '@mui/icons-material/PrecisionManufacturingRounded';
import BatteryChargingFullRoundedIcon from '@mui/icons-material/BatteryChargingFullRounded';
import BatteryFullRoundedIcon from '@mui/icons-material/BatteryFullRounded';
import BatteryAlertRoundedIcon from '@mui/icons-material/BatteryAlertRounded';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';

interface ShuttleCardProps {
  shuttle: ShuttleInfo | null;
  isLoading?: boolean;
}

export const ShuttleCard: React.FC<ShuttleCardProps> = ({ shuttle, isLoading }) => {
  if (isLoading || !shuttle) {
    return (
      <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
        <Typography color="text.secondary">Fetching live shuttle telemetry...</Typography>
      </Card>
    );
  }

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'IDLE':
        return <Chip label="IDLE / READY" color="success" size="small" sx={{ fontWeight: 700 }} />;
      case 'IN_TRANSIT':
        return <Chip label="IN TRANSIT" color="primary" size="small" sx={{ fontWeight: 700 }} />;
      case 'MAINTENANCE':
        return <Chip label="MAINTENANCE" color="warning" size="small" sx={{ fontWeight: 700 }} />;
      default:
        return <Chip label={status} size="small" sx={{ fontWeight: 700 }} />;
    }
  };

  const getBatteryIcon = (percent: number) => {
    if (percent > 60) return <BatteryFullRoundedIcon color="success" />;
    if (percent > 20) return <BatteryChargingFullRoundedIcon color="warning" />;
    return <BatteryAlertRoundedIcon color="error" />;
  };

  return (
    <Card className="shuttle-card" sx={{ p: { xs: 2.5, sm: 3.5 }, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2.5, borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'primary.light', color: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PrecisionManufacturingRoundedIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a' }}>
              {shuttle.identifier}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Autonomous Pallet Transfer Shuttle • Rail System 01
            </Typography>
          </Box>
        </Box>
        {getStatusChip(shuttle.status)}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5, my: 3 }}>
        {/* Battery Indicator Card */}
        <Box sx={{ p: 2.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {getBatteryIcon(shuttle.battery_percent)}
              <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
                Battery Level
              </Typography>
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', fontFamily: 'var(--font-mono)' }}>
              {shuttle.battery_percent}%
            </Typography>
          </Box>
          <Box className="progressbar-track" sx={{ height: 14, bgcolor: '#e2e8f0', borderRadius: 7, overflow: 'hidden' }}>
            <Box
              className="progressbar-fill"
              sx={{
                height: '100%',
                width: `${shuttle.battery_percent}%`,
                bgcolor: shuttle.battery_percent > 60 ? '#10b981' : shuttle.battery_percent > 20 ? '#f59e0b' : '#ef4444',
                borderRadius: 7,
                transition: 'width 0.4s ease',
              }}
              role="progressbar"
              aria-valuenow={shuttle.battery_percent}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </Box>
        </Box>

        {/* Operational Health Card */}
        <Box sx={{ p: 2.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#334155' }}>
              Operational Health
            </Typography>
            <HealthAndSafetyOutlinedIcon color="primary" />
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            Shuttle telemetry backed by database storage. Coordinates horizontal movements between storage locations and transfer point A1.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, color: 'text.secondary', fontSize: '0.75rem' }}>
        <span>Source: System Database</span>
        <span>Last updated: {new Date(shuttle.updated_at).toLocaleTimeString('en-IN')}</span>
      </Box>
    </Card>
  );
};
