import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { warehouseApi } from '../api/warehouse';
import { ShuttleCard } from '../components/ShuttleCard';
import { RefreshCw, Bot, Info } from 'lucide-react';

export const ShuttlePage: React.FC = () => {
  const { data: shuttle, isLoading, refetch } = useQuery({
    queryKey: ['shuttleStatus'],
    queryFn: warehouseApi.getShuttle,
    refetchInterval: 5000,
  });

  return (
    <div className="page-container max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Bot size={26} className="text-indigo-600 mr-2" />
            Shuttle Telemetry & Status
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Real-time status of the warehouse pallet transfer shuttle. Accessible by all roles.
          </p>
        </div>

        <button onClick={() => refetch()} className="btn btn-secondary" aria-label="Refresh shuttle telemetry">
          <RefreshCw size={15} className="mr-1.5" /> Refresh
        </button>
      </div>

      <ShuttleCard shuttle={shuttle || null} isLoading={isLoading} />

      <div className="mt-8 card p-6 bg-gray-50 border-gray-200">
        <div className="flex items-start">
          <Info size={20} className="text-indigo-600 mr-3 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-700 leading-relaxed space-y-2">
            <p className="font-semibold text-gray-900">Transfer Mechanism & Architecture:</p>
            <p>
              In this system, a single automated guided shuttle is responsible for horizontal transport between transfer
              point <strong>A1</strong> and storage locations <strong>B1 through E5</strong>.
            </p>
            <p>
              Physical hardware integration and movement animations are omitted as specified by the brief. All database
              transactions occur atomically, providing instant state updates while preserving audit integrity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
