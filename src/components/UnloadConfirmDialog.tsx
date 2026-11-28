import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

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
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="unload-modal-title">
      <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center text-rose-600">
            <AlertTriangle size={22} className="mr-2" />
            <h2 id="unload-modal-title" className="modal-title text-gray-900">
              Confirm Pallet Unload
            </h2>
          </div>
          <button onClick={onClose} className="btn-icon" aria-label="Cancel unload">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body space-y-3">
          <p className="text-gray-700 text-sm leading-relaxed">
            Are you sure you want to unload storage location <strong>{locationCode}</strong>?
          </p>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900 leading-relaxed">
            The shuttle will immediately transfer the pallet to transfer point <strong>A1</strong>, where it leaves
            warehouse stock.
          </div>

          {errorMessage && (
            <div className="alert-error" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="modal-footer pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="btn btn-danger"
            >
              {isLoading ? 'Unloading Shuttle...' : 'Confirm Unload'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
