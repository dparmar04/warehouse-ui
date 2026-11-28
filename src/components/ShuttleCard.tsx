import React from 'react';
import { ShuttleInfo } from '../types';
import { Bot, BatteryCharging, BatteryWarning, BatteryFull, Activity } from 'lucide-react';

interface ShuttleCardProps {
  shuttle: ShuttleInfo | null;
  isLoading?: boolean;
}

export const ShuttleCard: React.FC<ShuttleCardProps> = ({ shuttle, isLoading }) => {
  if (isLoading || !shuttle) {
    return (
      <div className="card animate-pulse p-6">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-10 bg-gray-200 rounded mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'IDLE':
        return <span className="status-badge bg-emerald-100 text-emerald-800">Idle / Ready</span>;
      case 'IN_TRANSIT':
        return <span className="status-badge bg-blue-100 text-blue-800">In Transit</span>;
      case 'MAINTENANCE':
        return <span className="status-badge bg-amber-100 text-amber-800">Maintenance</span>;
      default:
        return <span className="status-badge bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const getBatteryColor = (percent: number) => {
    if (percent > 60) return 'bg-emerald-500';
    if (percent > 20) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getBatteryIcon = (percent: number) => {
    if (percent > 70) return <BatteryFull size={24} className="text-emerald-600" />;
    if (percent > 20) return <BatteryCharging size={24} className="text-amber-600" />;
    return <BatteryWarning size={24} className="text-rose-600" />;
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg mr-3">
            <Bot size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{shuttle.identifier}</h2>
            <p className="text-xs text-gray-500">Autonomous Pallet Transfer Shuttle</p>
          </div>
        </div>
        <div>{getStatusBadge(shuttle.status)}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        {/* Battery Indicator */}
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Battery Level</span>
            <div className="flex items-center space-x-1">
              {getBatteryIcon(shuttle.battery_percent)}
              <span className="font-bold text-gray-900 text-lg">{shuttle.battery_percent}%</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3.5 overflow-hidden">
            <div
              className={`h-3.5 rounded-full transition-all duration-500 ${getBatteryColor(
                shuttle.battery_percent
              )}`}
              style={{ width: `${shuttle.battery_percent}%` }}
              role="progressbar"
              aria-valuenow={shuttle.battery_percent}
              aria-valuemin={0}
              aria-valuemax={100}
            ></div>
          </div>
        </div>

        {/* Operational Status */}
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Operational Health</span>
            <Activity size={20} className="text-indigo-600" />
          </div>
          <p className="mt-2 text-sm text-gray-600 leading-snug">
            Shuttle telemetry backed by database storage. Operates immediate transfers between storage cells and transfer point A1.
          </p>
        </div>
      </div>

      <div className="text-xs text-gray-400 flex justify-between items-center pt-2">
        <span>Source: System Database</span>
        <span>Last updated: {new Date(shuttle.updated_at).toLocaleTimeString('en-IN')}</span>
      </div>
    </div>
  );
};
