import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { warehouseApi } from '../api/warehouse';
import { OccupancyChart } from '../components/OccupancyChart';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import PieChartOutlineRoundedIcon from '@mui/icons-material/PieChartOutlineRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';

export const DashboardPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'IN_STOCK' | 'REMOVED'>('ALL');
  const [activeTab, setActiveTab] = useState<'pallets' | 'movements'>('pallets');

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: warehouseApi.getDashboardSummary,
    refetchInterval: 5000,
  });

  const { data: historyData } = useQuery({
    queryKey: ['dashboardHistory'],
    queryFn: warehouseApi.getDashboardHistory,
    refetchInterval: 10000,
  });

  const { data: pallets = [], isLoading: palletsLoading, refetch: refetchPallets } = useQuery({
    queryKey: ['dashboardPallets', searchTerm, statusFilter],
    queryFn: () =>
      warehouseApi.getDashboardPallets({
        search: searchTerm || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
  });

  const { data: movements = [], isLoading: movementsLoading } = useQuery({
    queryKey: ['dashboardMovements'],
    queryFn: warehouseApi.getDashboardMovements,
  });

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleString('en-IN', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 1240 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', pb: 2.5, borderBottom: '1px solid #e4e4e7', gap: 2 }}>
        <Box>
          <Typography component="h1" variant="h5" sx={{ fontWeight: 800, color: '#09090b', display: 'flex', alignItems: 'center', gap: 1 }}>
            <BarChartRoundedIcon sx={{ color: '#2563eb' }} />
            Auditor Capacity & Placement Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: '#71717a', mt: 0.5 }}>
            Total warehouse capacity: 24 storage locations (A1 reserved for entry/exit transfers).
          </Typography>
        </Box>

        <Button
          onClick={() => {
            refetchSummary();
            refetchPallets();
          }}
          variant="outlined"
          size="small"
          startIcon={<RefreshRoundedIcon />}
          sx={{ borderColor: '#e4e4e7', color: '#52525b', borderRadius: '6px' }}
        >
          Refresh Data
        </Button>
      </Box>

      {/* KPI Metric Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2, my: 3.5 }}>
        <Card className="metric-card" sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e4e4e7' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="metric-label" style={{ fontWeight: 600, fontSize: '0.825rem', color: '#71717a' }}>Storage Locations</span>
            <LayersOutlinedIcon sx={{ color: '#2563eb', fontSize: 20 }} />
          </Box>
          <Typography className="metric-value" sx={{ fontSize: '1.85rem', fontWeight: 800, color: '#09090b', mt: 1 }}>
            {summaryLoading ? '—' : summary?.total_storage_locations ?? 24}
          </Typography>
          <Typography className="metric-subtext" sx={{ fontSize: '0.75rem', color: '#a1a1aa', mt: 0.5 }}>
            Total storage (excluding A1)
          </Typography>
        </Card>

        <Card className="metric-card" sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e4e4e7' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="metric-label" style={{ fontWeight: 600, fontSize: '0.825rem', color: '#71717a' }}>Occupied Pallets</span>
            <Inventory2OutlinedIcon sx={{ color: '#dc2626', fontSize: 20 }} />
          </Box>
          <Typography className="metric-value" sx={{ fontSize: '1.85rem', fontWeight: 800, color: '#09090b', mt: 1 }}>
            {summaryLoading ? '—' : summary?.occupied_count ?? 0}
          </Typography>
          <Typography className="metric-subtext" sx={{ fontSize: '0.75rem', color: '#a1a1aa', mt: 0.5 }}>
            Active stored inventory
          </Typography>
        </Card>

        <Card className="metric-card" sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e4e4e7' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="metric-label" style={{ fontWeight: 600, fontSize: '0.825rem', color: '#71717a' }}>Free Capacity</span>
            <CheckCircleOutlineRoundedIcon sx={{ color: '#059669', fontSize: 20 }} />
          </Box>
          <Typography className="metric-value" sx={{ fontSize: '1.85rem', fontWeight: 800, color: '#09090b', mt: 1 }}>
            {summaryLoading ? '—' : summary?.free_count ?? 24}
          </Typography>
          <Typography className="metric-subtext" sx={{ fontSize: '0.75rem', color: '#a1a1aa', mt: 0.5 }}>
            Available cells
          </Typography>
        </Card>

        <Card className="metric-card" sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e4e4e7' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="metric-label" style={{ fontWeight: 600, fontSize: '0.825rem', color: '#71717a' }}>Occupancy Rate</span>
            <PieChartOutlineRoundedIcon sx={{ color: '#d97706', fontSize: 20 }} />
          </Box>
          <Typography className="metric-value" sx={{ fontSize: '1.85rem', fontWeight: 800, color: '#09090b', mt: 1 }}>
            {summaryLoading ? '—' : `${summary?.occupancy_rate ?? 0}%`}
          </Typography>
          <Typography className="metric-subtext" sx={{ fontSize: '0.75rem', color: '#a1a1aa', mt: 0.5 }}>
            Utilized capacity
          </Typography>
        </Card>
      </Box>

      {/* 7-Day Occupancy Trend */}
      <Box sx={{ mb: 4 }}>
        <OccupancyChart
          history={historyData?.history || []}
          definition={historyData?.definition}
        />
      </Box>

      {/* Tabs & Data Table Card */}
      <Card sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, border: '1px solid #e4e4e7', bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { xs: 'flex-start', md: 'center' }, justifyContent: 'space-between', pb: 2, borderBottom: '1px solid #f4f4f5', gap: 2 }}>
          {/* Modern Segmented Navigation Tabs */}
          <Box sx={{ bgcolor: '#f4f4f5', p: '3px', borderRadius: '8px', display: 'inline-flex' }}>
            <Button
              onClick={() => setActiveTab('pallets')}
              sx={{
                bgcolor: activeTab === 'pallets' ? '#ffffff' : 'transparent',
                color: activeTab === 'pallets' ? '#09090b' : '#71717a',
                fontWeight: activeTab === 'pallets' ? 700 : 500,
                fontSize: '0.825rem',
                borderRadius: '6px',
                px: 2,
                py: 0.65,
                boxShadow: activeTab === 'pallets' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                '&:hover': { bgcolor: activeTab === 'pallets' ? '#ffffff' : 'rgba(0,0,0,0.04)' },
              }}
            >
              Pallet Inspection ({pallets.length})
            </Button>
            <Button
              onClick={() => setActiveTab('movements')}
              sx={{
                bgcolor: activeTab === 'movements' ? '#ffffff' : 'transparent',
                color: activeTab === 'movements' ? '#09090b' : '#71717a',
                fontWeight: activeTab === 'movements' ? 700 : 500,
                fontSize: '0.825rem',
                borderRadius: '6px',
                px: 2,
                py: 0.65,
                boxShadow: activeTab === 'movements' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                '&:hover': { bgcolor: activeTab === 'movements' ? '#ffffff' : 'rgba(0,0,0,0.04)' },
              }}
            >
              Stock Movement Log ({movements.length})
            </Button>
          </Box>

          {activeTab === 'pallets' && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: { xs: '100%', md: 'auto' }, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search pallet, barcode, item..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ width: { xs: '100%', sm: 260 }, bgcolor: '#ffffff' }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon sx={{ fontSize: 18, color: '#a1a1aa' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                select
                size="small"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                sx={{ width: { xs: '100%', sm: 160 }, bgcolor: '#ffffff' }}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="IN_STOCK">In Stock Only</MenuItem>
                <MenuItem value="REMOVED">Removed Only</MenuItem>
              </TextField>
            </Box>
          )}
        </Box>

        {/* Tab 1: Pallet Inspection Table */}
        {activeTab === 'pallets' && (
          <Box sx={{ overflowX: 'auto', mt: 2 }}>
            {palletsLoading ? (
              <Box sx={{ py: 6, textAlign: 'center', color: '#a1a1aa' }}>Loading pallets...</Box>
            ) : pallets.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center', color: '#a1a1aa' }}>No pallets matched the query criteria.</Box>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pallet #</th>
                    <th>Barcode</th>
                    <th>Item / Product</th>
                    <th>Qty</th>
                    <th>Status</th>
                    <th>Location</th>
                    <th>Loaded</th>
                    <th>Unloaded</th>
                  </tr>
                </thead>
                <tbody>
                  {pallets.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#09090b' }}>{p.pallet_number}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#71717a' }}>{p.barcode}</td>
                      <td style={{ fontWeight: 500, color: '#27272a' }}>{p.item_name}</td>
                      <td>{p.quantity}</td>
                      <td>
                        {p.status === 'IN_STOCK' ? (
                          <Chip label="IN STOCK" size="small" sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', height: 22 }} />
                        ) : (
                          <Chip label="REMOVED" size="small" sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: '#f4f4f5', color: '#71717a', border: '1px solid #e4e4e7', height: 22 }} />
                        )}
                      </td>
                      <td style={{ fontWeight: 700, color: '#09090b', fontFamily: 'var(--font-mono)' }}>{p.location_code || '—'}</td>
                      <td style={{ fontSize: '0.8rem', color: '#71717a' }}>{formatDate(p.loaded_at)}</td>
                      <td style={{ fontSize: '0.8rem', color: '#71717a' }}>{formatDate(p.unloaded_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>
        )}

        {/* Tab 2: Stock Movement Audit Log */}
        {activeTab === 'movements' && (
          <Box sx={{ overflowX: 'auto', mt: 2 }}>
            {movementsLoading ? (
              <Box sx={{ py: 6, textAlign: 'center', color: '#a1a1aa' }}>Loading stock movements...</Box>
            ) : movements.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center', color: '#a1a1aa' }}>No movement audit logs recorded yet.</Box>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Movement ID</th>
                    <th>Timestamp</th>
                    <th>Type</th>
                    <th>Pallet #</th>
                    <th>Location</th>
                    <th>Qty</th>
                    <th>Operator</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((m) => (
                    <tr key={m.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: '#71717a' }}>#{m.id}</td>
                      <td style={{ fontSize: '0.8rem', color: '#71717a' }}>{formatDate(m.timestamp)}</td>
                      <td>
                        {m.movement_type === 'LOAD' ? (
                          <Chip label="LOAD" size="small" sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', height: 22 }} />
                        ) : (
                          <Chip label="UNLOAD" size="small" sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', height: 22 }} />
                        )}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#09090b' }}>{m.pallet_number}</td>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{m.location_code}</td>
                      <td>{m.quantity}</td>
                      <td style={{ fontWeight: 500, color: '#52525b' }}>{m.user_username || 'System'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>
        )}
      </Card>
    </div>
  );
};
