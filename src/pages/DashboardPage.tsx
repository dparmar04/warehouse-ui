import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { warehouseApi } from '../api/warehouse';
import { OccupancyChart } from '../components/OccupancyChart';
import {
  BarChart3,
  Search,
  Filter,
  RefreshCw,
  Package,
  Layers,
  Percent,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'IN_STOCK' | 'REMOVED'>('ALL');
  const [activeTab, setActiveTab] = useState<'pallets' | 'movements'>('pallets');

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: warehouseApi.getDashboardSummary,
    refetchInterval: 5000,
  });

  const { data: historyData, isLoading: historyLoading } = useQuery({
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
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <BarChart3 size={26} className="text-indigo-600 mr-2" />
            Auditor Capacity & Placement Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Inspecting occupancy statistics, 7-day historical trends, and stock movements.
          </p>
        </div>

        <button
          onClick={() => {
            refetchSummary();
            refetchPallets();
          }}
          className="btn btn-secondary self-start sm:self-auto"
        >
          <RefreshCw size={15} className="mr-1.5" /> Refresh Data
        </button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-label">Storage Locations</span>
            <Layers size={18} className="text-indigo-600" />
          </div>
          <div className="metric-value text-gray-900">
            {summaryLoading ? '—' : summary?.total_storage_locations ?? 24}
          </div>
          <span className="metric-subtext">Total storage (excluding A1)</span>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-label">Occupied Pallets</span>
            <Package size={18} className="text-rose-600" />
          </div>
          <div className="metric-value text-rose-600">
            {summaryLoading ? '—' : summary?.occupied_count ?? 0}
          </div>
          <span className="metric-subtext">Currently stored in warehouse</span>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-label">Free Capacity</span>
            <Package size={18} className="text-emerald-600" />
          </div>
          <div className="metric-value text-emerald-600">
            {summaryLoading ? '—' : summary?.free_count ?? 24}
          </div>
          <span className="metric-subtext">Available for loading</span>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-label">Occupancy Rate</span>
            <Percent size={18} className="text-blue-600" />
          </div>
          <div className="metric-value text-blue-600">
            {summaryLoading ? '—' : `${summary?.occupancy_rate ?? 0}%`}
          </div>
          <span className="metric-subtext">Floor utilization percentage</span>
        </div>
      </div>

      {/* 7-Day Chart Section */}
      <div className="mb-8">
        {historyLoading ? (
          <div className="card p-12 text-center text-gray-500">
            <RefreshCw className="animate-spin mx-auto text-indigo-600 mb-2" size={24} />
            <p>Loading 7-day occupancy metrics...</p>
          </div>
        ) : (
          <OccupancyChart
            history={historyData?.history || []}
            definition={historyData?.definition}
          />
        )}
      </div>

      {/* Tabs & Data Table */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 pb-4 gap-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('pallets')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'pallets'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pallet Inspection ({pallets.length})
            </button>
            <button
              onClick={() => setActiveTab('movements')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'movements'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Stock Movement Log ({movements.length})
            </button>
          </div>

          {activeTab === 'pallets' && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search pallet, barcode, item..."
                  className="input-field pl-9 py-1.5 text-xs w-full sm:w-64"
                />
              </div>

              <div className="flex items-center space-x-1">
                <Filter size={15} className="text-gray-500 mr-1" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="input-field py-1.5 text-xs"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="IN_STOCK">In Stock Only</option>
                  <option value="REMOVED">Removed Only</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Tab 1: Pallet Inspection Table */}
        {activeTab === 'pallets' && (
          <div className="overflow-x-auto mt-4">
            {palletsLoading ? (
              <div className="py-8 text-center text-gray-500">Loading pallets...</div>
            ) : pallets.length === 0 ? (
              <div className="py-8 text-center text-gray-500">No pallets matched the query criteria.</div>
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
                      <td className="font-mono font-medium text-gray-900">{p.pallet_number}</td>
                      <td className="font-mono text-xs text-gray-600">{p.barcode}</td>
                      <td className="font-medium text-gray-800">{p.item_name}</td>
                      <td>{p.quantity}</td>
                      <td>
                        {p.status === 'IN_STOCK' ? (
                          <span className="badge badge-technician">In Stock</span>
                        ) : (
                          <span className="badge badge-removed">Removed</span>
                        )}
                      </td>
                      <td className="font-bold text-gray-900">{p.location_code || '—'}</td>
                      <td className="text-xs text-gray-600">{formatDate(p.loaded_at)}</td>
                      <td className="text-xs text-gray-600">{formatDate(p.unloaded_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Stock Movement Audit Log */}
        {activeTab === 'movements' && (
          <div className="overflow-x-auto mt-4">
            {movementsLoading ? (
              <div className="py-8 text-center text-gray-500">Loading stock movements...</div>
            ) : movements.length === 0 ? (
              <div className="py-8 text-center text-gray-500">No movements recorded yet.</div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Pallet #</th>
                    <th>Barcode</th>
                    <th>Item</th>
                    <th>Location</th>
                    <th>Operator</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((m) => (
                    <tr key={m.id}>
                      <td>
                        {m.movement_type === 'LOAD' ? (
                          <span className="badge badge-technician">LOAD</span>
                        ) : (
                          <span className="badge badge-removed">UNLOAD</span>
                        )}
                      </td>
                      <td className="font-mono font-medium text-gray-900">{m.pallet_number}</td>
                      <td className="font-mono text-xs text-gray-600">{m.barcode}</td>
                      <td className="text-gray-800">{m.item_name}</td>
                      <td className="font-bold text-gray-900">{m.location_code}</td>
                      <td className="text-gray-700">{m.user_username || 'System'}</td>
                      <td className="text-xs text-gray-600">{formatDate(m.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
