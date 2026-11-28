import React from 'react';
import { LocationCell } from '../types';
import { ArrowLeftRight, CheckCircle2, PackageCheck } from 'lucide-react';

interface WarehouseGridProps {
  locations: LocationCell[];
  selectedLocation: LocationCell | null;
  onSelectLocation: (location: LocationCell) => void;
  onCellDoubleClick?: (location: LocationCell) => void;
}

export const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
}) => {
  const columns = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];

  // Lookup map for fast lookup
  const locMap = new Map<string, LocationCell>();
  locations.forEach((loc) => locMap.set(loc.code, loc));

  return (
    <div className="grid-container">
      {/* Column Headers A-E */}
      <div className="grid-header-row">
        <div className="grid-corner-cell"></div>
        {columns.map((col) => (
          <div key={col} className="grid-col-header">
            {col}
          </div>
        ))}
      </div>

      {/* Grid Rows 1-5 */}
      {rows.map((row) => (
        <div key={row} className="grid-row">
          {/* Row Number Header */}
          <div className="grid-row-header">{row}</div>

          {/* Cells A(row) - E(row) */}
          {columns.map((col) => {
            const code = `${col}${row}`;
            const cell = locMap.get(code);

            if (!cell) {
              return (
                <div key={code} className="cell cell-loading">
                  {code}
                </div>
              );
            }

            const isSelected = selectedLocation?.code === code;

            if (cell.is_transfer_point) {
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectLocation(cell)}
                  className={`cell cell-transfer ${isSelected ? 'cell-selected' : ''}`}
                  aria-label="Location A1, designated transient transfer point for pallet entry and exit"
                >
                  <div className="cell-top">
                    <span className="cell-code">{code}</span>
                    <ArrowLeftRight size={16} className="text-blue-700" />
                  </div>
                  <div className="cell-body">
                    <span className="transfer-title">TRANSFER POINT</span>
                    <span className="transfer-subtitle">Entry / Exit</span>
                  </div>
                </button>
              );
            }

            const isOccupied = cell.is_occupied;
            const stateClass = isOccupied ? 'cell-occupied' : 'cell-free';

            return (
              <button
                key={code}
                type="button"
                onClick={() => onSelectLocation(cell)}
                className={`cell ${stateClass} ${isSelected ? 'cell-selected' : ''}`}
                aria-label={`Location ${code}, storage location, status: ${
                  isOccupied ? 'Occupied with pallet ' + (cell.pallet?.pallet_number || '') : 'Free'
                }`}
              >
                <div className="cell-top">
                  <span className="cell-code">{code}</span>
                  {isOccupied ? (
                    <PackageCheck size={16} className="text-red-600" />
                  ) : (
                    <CheckCircle2 size={16} className="text-emerald-600" />
                  )}
                </div>
                <div className="cell-body">
                  <span className={`cell-status-text ${isOccupied ? 'text-red-700' : 'text-emerald-700'}`}>
                    {isOccupied ? 'OCCUPIED' : 'FREE'}
                  </span>
                  {isOccupied && cell.pallet && (
                    <span className="cell-pallet-tag" title={cell.pallet.item_name}>
                      {cell.pallet.pallet_number}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ))}

      {/* Accessible Legend */}
      <div className="grid-legend" aria-label="Floor map legend">
        <div className="legend-item">
          <div className="legend-indicator bg-emerald-500 border-emerald-600"></div>
          <span>Free Storage Location (Ready for Load)</span>
        </div>
        <div className="legend-item">
          <div className="legend-indicator bg-rose-500 border-rose-600"></div>
          <span>Occupied Storage Location (Click to View/Unload)</span>
        </div>
        <div className="legend-item">
          <div className="legend-indicator bg-blue-500 border-blue-600"></div>
          <span>A1 Transfer Point (Transient Entry / Exit)</span>
        </div>
      </div>
    </div>
  );
};
