import React from 'react';
import { LocationCell } from '../types';
import { useAuth } from '../context/AuthContext';
import { X, Package, Hash, Barcode, Calendar, User, ArrowDownToLine } from 'lucide-react';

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
    <div className="drawer-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 id="drawer-title" className="drawer-title">
              Location {location.code}
            </h2>
            <p className="drawer-subtitle">
              {isTransfer
                ? 'Designated Transfer Point (A1)'
                : isOccupied
                ? 'Occupied Storage Location'
                : 'Free Storage Location'}
            </p>
          </div>
          <button onClick={onClose} className="btn-icon" aria-label="Close details panel">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {isTransfer ? (
            <div className="info-card bg-blue-50 border-blue-200">
              <h3 className="info-card-title text-blue-900">Transfer Point Details</h3>
              <p className="text-sm text-blue-800 mt-1 leading-relaxed">
                Location <strong>A1</strong> is the designated transient transfer point where pallets enter and leave the
                warehouse.
              </p>
              <p className="text-sm text-blue-800 mt-2 leading-relaxed">
                Pallets are palletized here prior to shuttle transfer into storage, and returned here upon unload where
                they immediately leave warehouse stock without a separate tray-clear operation.
              </p>
            </div>
          ) : isOccupied && pallet ? (
            <div className="space-y-4">
              <div className="info-card">
                <span className="info-label">Item / Product Name</span>
                <div className="flex items-center mt-1">
                  <Package size={18} className="text-gray-500 mr-2 flex-shrink-0" />
                  <span className="font-semibold text-gray-900 text-base">{pallet.item_name}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="info-card">
                  <span className="info-label">Pallet Number</span>
                  <div className="flex items-center mt-1">
                    <Hash size={16} className="text-gray-500 mr-1.5" />
                    <span className="font-mono font-medium text-gray-900">{pallet.pallet_number}</span>
                  </div>
                </div>

                <div className="info-card">
                  <span className="info-label">Quantity</span>
                  <div className="flex items-center mt-1">
                    <span className="font-bold text-gray-900 text-lg">{pallet.quantity}</span>
                    <span className="text-xs text-gray-500 ml-1">units</span>
                  </div>
                </div>
              </div>

              <div className="info-card">
                <span className="info-label">Barcode</span>
                <div className="flex items-center mt-1">
                  <Barcode size={18} className="text-gray-500 mr-2 flex-shrink-0" />
                  <span className="font-mono text-sm text-gray-800">{pallet.barcode}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="info-card">
                  <span className="info-label">Loaded At</span>
                  <div className="flex items-center mt-1">
                    <Calendar size={15} className="text-gray-500 mr-1.5 flex-shrink-0" />
                    <span className="text-xs text-gray-700">{formatDate(pallet.loaded_at)}</span>
                  </div>
                </div>

                <div className="info-card">
                  <span className="info-label">Loaded By</span>
                  <div className="flex items-center mt-1">
                    <User size={15} className="text-gray-500 mr-1.5 flex-shrink-0" />
                    <span className="text-xs font-medium text-gray-800">
                      {pallet.loaded_by_username || 'System Seed'}
                    </span>
                  </div>
                </div>
              </div>

              {canOperateStock && (
                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={() => onUnload(location.code)}
                    className="btn btn-danger w-full py-2.5"
                  >
                    Unload Pallet to A1
                  </button>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Shuttle will transfer this pallet to A1 and remove it from warehouse stock.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state-drawer">
              <div className="empty-icon-circle bg-emerald-100 text-emerald-600">
                <Package size={28} />
              </div>
              <h3 className="font-medium text-gray-900 mt-3">Location {location.code} is Free</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-xs">
                This storage location is currently unoccupied and ready to receive a pallet.
              </p>
              {canOperateStock && (
                <button
                  onClick={() => onLoadIntoCell(location.code)}
                  className="btn btn-primary mt-4"
                >
                  <ArrowDownToLine size={16} className="mr-1.5" />
                  Load Pallet into {location.code}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
