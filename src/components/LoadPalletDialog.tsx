import React, { useState, useEffect } from 'react';
import { LoadPalletPayload } from '../api/warehouse';
import { X, ArrowDownToLine, AlertCircle } from 'lucide-react';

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

  if (!isOpen) return null;

  // Available storage coordinates (B1-E5, excluding A1)
  const columns = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];
  const storageLocations: string[] = [];
  for (const r of rows) {
    for (const c of columns) {
      const code = `${c}${r}`;
      if (code !== 'A1') {
        storageLocations.push(code);
      }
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
      // Reset form on success
      setPalletNumber('');
      setBarcode('');
      setItemName('');
      setQuantity(10);
      onClose();
    } catch {
      // Backend error is passed via props errorMessage
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center">
            <ArrowDownToLine className="text-indigo-600 mr-2" size={22} />
            <h2 id="modal-title" className="modal-title">
              Load Pallet (Palletize & Shuttle Transfer)
            </h2>
          </div>
          <button onClick={onClose} className="btn-icon" aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-4">
          <p className="text-xs text-gray-500">
            Represents palletization at transfer point A1 followed by automatic shuttle transfer to the destination cell.
          </p>

          {(validationError || errorMessage) && (
            <div className="alert-error" role="alert">
              <AlertCircle size={18} className="mr-2 flex-shrink-0" />
              <span>{validationError || errorMessage}</span>
            </div>
          )}

          <div>
            <label className="input-label" htmlFor="destination-select">
              Destination Storage Location
            </label>
            <select
              id="destination-select"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="input-field"
              required
            >
              {storageLocations.map((code) => (
                <option key={code} value={code}>
                  Location {code}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="input-label" htmlFor="pallet-number-input">
                Pallet Number
              </label>
              <input
                id="pallet-number-input"
                type="text"
                value={palletNumber}
                onChange={(e) => setPalletNumber(e.target.value)}
                placeholder="e.g. PAL-2045"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="input-label" htmlFor="barcode-input">
                Barcode
              </label>
              <input
                id="barcode-input"
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="e.g. BC-2045"
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="input-label" htmlFor="item-name-input">
              Item / Product Name
            </label>
            <input
              id="item-name-input"
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Solar Inverter Components"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="input-label" htmlFor="quantity-input">
              Quantity (Units)
            </label>
            <input
              id="quantity-input"
              type="number"
              min={1}
              max={100000}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
              className="input-field"
              required
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
            >
              {isLoading ? 'Transferring Pallet...' : 'Submit Load Operation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
