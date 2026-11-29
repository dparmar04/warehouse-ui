import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warehouseApi, LoadPalletPayload } from '../api/warehouse';
import { LocationCell } from '../types';
import { useAuth } from '../context/AuthContext';
import { WarehouseGrid } from '../components/WarehouseGrid';
import { PalletDetailsDrawer } from '../components/PalletDetailsDrawer';
import { LoadPalletDialog } from '../components/LoadPalletDialog';
import { UnloadConfirmDialog } from '../components/UnloadConfirmDialog';
import { ArrowDownToLine, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

export const WarehousePage: React.FC = () => {
  const { canOperateStock } = useAuth();
  const queryClient = useQueryClient();

  const [selectedLocation, setSelectedLocation] = useState<LocationCell | null>(null);
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [initialDestination, setInitialDestination] = useState('B1');
  const [unloadLocationCode, setUnloadLocationCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Poll floor map every 3.5s (within the 5s requirement)
  const {
    data: locations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['warehouseMap'],
    queryFn: warehouseApi.getMap,
    refetchInterval: 3500,
    refetchIntervalInBackground: false,
  });

  // Keep selectedLocation updated with fresh polling data
  React.useEffect(() => {
    if (selectedLocation && locations.length > 0) {
      const fresh = locations.find((l) => l.code === selectedLocation.code);
      if (fresh) {
        setSelectedLocation(fresh);
      }
    }
  }, [locations, selectedLocation]);

  // Load pallet mutation
  const loadMutation = useMutation({
    mutationFn: (payload: LoadPalletPayload) => warehouseApi.loadPallet(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['warehouseMap'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardHistory'] });
      setFeedback({ type: 'success', message: data.message });
      setLoadModalOpen(false);
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      const detail = err.response?.data?.detail || 'Failed to load pallet.';
      setFeedback({ type: 'error', message: detail });
    },
  });

  // Unload pallet mutation
  const unloadMutation = useMutation({
    mutationFn: (locationCode: string) => warehouseApi.unloadPallet(locationCode),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['warehouseMap'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardHistory'] });
      setFeedback({ type: 'success', message: data.message });
      setUnloadLocationCode(null);
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      const detail = err.response?.data?.detail || 'Failed to unload pallet.';
      setFeedback({ type: 'error', message: detail });
    },
  });

  const handleCellSelect = (location: LocationCell) => {
    setSelectedLocation(location);
  };

  const handleOpenLoadForCell = (code: string) => {
    if (code !== 'A1') {
      setInitialDestination(code);
    }
    setLoadModalOpen(true);
  };

  const handleUnloadFromDrawer = (code: string) => {
    setUnloadLocationCode(code);
  };

  // Quick summary counts for header
  const occupiedCount = locations.filter((l) => !l.is_transfer_point && l.is_occupied).length;
  const freeCount = 24 - occupiedCount;

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">5×5 Warehouse Floor Map</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Real-time pallet placement and shuttle transfer monitoring. Polling every 3.5s.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {canOperateStock && (
            <button
              onClick={() => {
                const firstFree = locations.find((l) => !l.is_transfer_point && !l.is_occupied)?.code || 'B1';
                setInitialDestination(firstFree);
                setLoadModalOpen(true);
              }}
              className="btn btn-primary"
            >
              <ArrowDownToLine size={16} className="mr-1.5" />
              Load Pallet
            </button>
          )}

          <button
            onClick={() => refetch()}
            className="btn btn-secondary"
            title="Refresh warehouse map"
            aria-label="Refresh warehouse map"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Quick Summary Pill Bar */}
      <div className="flex flex-wrap items-center gap-3 my-4">
        <div
          className="summary-pill bg-emerald-50 text-emerald-800 border-emerald-200"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '6px 14px',
            borderRadius: '9999px',
            border: '1px solid #bbf7d0',
            backgroundColor: '#f0fdf4',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
          }}
        >
          <span style={{ fontWeight: 800, color: '#047857', fontSize: '0.95rem', marginRight: '6px' }}>{freeCount}</span>
          <span style={{ fontSize: '0.825rem', color: '#065f46', fontWeight: 600 }}>Free Locations</span>
        </div>
        <div
          className="summary-pill bg-rose-50 text-rose-800 border-rose-200"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '6px 14px',
            borderRadius: '9999px',
            border: '1px solid #fecaca',
            backgroundColor: '#fef2f2',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
          }}
        >
          <span style={{ fontWeight: 800, color: '#b91c1c', fontSize: '0.95rem', marginRight: '6px' }}>{occupiedCount}</span>
          <span style={{ fontSize: '0.825rem', color: '#991b1b', fontWeight: 600 }}>Occupied Pallets</span>
        </div>
        <div
          className="summary-pill bg-blue-50 text-blue-800 border-blue-200"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '6px 14px',
            borderRadius: '9999px',
            border: '1px solid #bfdbfe',
            backgroundColor: '#eff6ff',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
          }}
        >
          <span style={{ fontWeight: 800, color: '#1d4ed8', fontSize: '0.95rem', marginRight: '6px' }}>A1</span>
          <span style={{ fontSize: '0.825rem', color: '#1e40af', fontWeight: 600 }}>Transient Transfer Point</span>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'} my-3`}
          role="alert"
        >
          {feedback.type === 'success' ? (
            <CheckCircle size={18} className="mr-2 flex-shrink-0" />
          ) : (
            <AlertCircle size={18} className="mr-2 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Grid Display */}
      {isLoading ? (
        <div className="card p-12 text-center text-gray-500">
          <RefreshCw className="animate-spin mx-auto text-indigo-600 mb-2" size={28} />
          <p>Loading warehouse floor grid...</p>
        </div>
      ) : isError ? (
        <div className="card p-8 text-center text-rose-600 bg-rose-50 border-rose-200">
          <AlertCircle className="mx-auto mb-2" size={28} />
          <p className="font-medium">Failed to communicate with warehouse API.</p>
          <p className="text-xs text-rose-500 mt-1">{(error as any)?.message || 'Server error'}</p>
          <button onClick={() => refetch()} className="btn btn-secondary mt-3">
            Retry Connection
          </button>
        </div>
      ) : (
        <WarehouseGrid
          locations={locations}
          selectedLocation={selectedLocation}
          onSelectLocation={handleCellSelect}
        />
      )}

      {/* Pallet Details Drawer */}
      <PalletDetailsDrawer
        location={selectedLocation}
        onClose={() => setSelectedLocation(null)}
        onUnload={handleUnloadFromDrawer}
        onLoadIntoCell={handleOpenLoadForCell}
      />

      {/* Load Pallet Dialog */}
      <LoadPalletDialog
        isOpen={loadModalOpen}
        initialDestination={initialDestination}
        locations={locations}
        onClose={() => setLoadModalOpen(false)}
        onSubmit={async (payload) => {
          await loadMutation.mutateAsync(payload);
        }}
        isLoading={loadMutation.isPending}
        errorMessage={loadMutation.isError ? (loadMutation.error as any)?.response?.data?.detail : null}
      />

      {/* Unload Confirmation Dialog */}
      <UnloadConfirmDialog
        isOpen={unloadLocationCode !== null}
        locationCode={unloadLocationCode || ''}
        onClose={() => setUnloadLocationCode(null)}
        onConfirm={async () => {
          if (unloadLocationCode) {
            await unloadMutation.mutateAsync(unloadLocationCode);
          }
        }}
        isLoading={unloadMutation.isPending}
        errorMessage={unloadMutation.isError ? (unloadMutation.error as any)?.response?.data?.detail : null}
      />
    </div>
  );
};
