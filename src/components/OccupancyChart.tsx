import React, { useState } from 'react';
import { DayOccupancyHistory } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { Table, BarChart2 } from 'lucide-react';

interface OccupancyChartProps {
  history: DayOccupancyHistory[];
  definition?: string;
}

export const OccupancyChart: React.FC<OccupancyChartProps> = ({ history, definition }) => {
  const [viewTable, setViewTable] = useState(false);

  // Transform data for stacked capacity chart
  const chartData = history.map((item) => ({
    date: item.display_date,
    Occupied: item.occupied,
    Free: item.free,
    rawDate: item.date,
    isLive: item.is_live,
  }));

  return (
    <div className="card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">7-Day Warehouse Occupancy & Capacity Trend</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Total warehouse capacity: 24 storage locations (A1 is transfer point).
          </p>
        </div>

        <button
          onClick={() => setViewTable(!viewTable)}
          className="btn btn-secondary text-xs py-1.5 px-3 self-start sm:self-auto"
          aria-label={viewTable ? 'Switch to interactive chart view' : 'Switch to accessible data table view'}
        >
          {viewTable ? (
            <>
              <BarChart2 size={14} className="mr-1" /> View Chart
            </>
          ) : (
            <>
              <Table size={14} className="mr-1" /> View Table
            </>
          )}
        </button>
      </div>

      {definition && (
        <div className="my-3 p-3 bg-blue-50 border border-blue-100 rounded text-xs text-blue-900 leading-relaxed">
          <strong>Definition:</strong> {definition}
        </div>
      )}

      {viewTable ? (
        <div className="overflow-x-auto mt-4">
          <table className="data-table" aria-label="7-Day Historical Occupancy Data">
            <thead>
              <tr>
                <th>Date</th>
                <th>Occupied Pallets</th>
                <th>Free Storage Locations</th>
                <th>Occupancy %</th>
                <th>State Type</th>
              </tr>
            </thead>
            <tbody>
              {history.map((day) => {
                const percent = Math.round((day.occupied / 24) * 100);
                return (
                  <tr key={day.date}>
                    <td className="font-medium text-gray-900">{day.display_date}</td>
                    <td className="text-rose-700 font-semibold">{day.occupied} pallets</td>
                    <td className="text-emerald-700 font-semibold">{day.free} free</td>
                    <td>{percent}%</td>
                    <td>
                      {day.is_live ? (
                        <span className="badge badge-admin">Live Now</span>
                      ) : (
                        <span className="text-xs text-gray-500">Historical 23:59:59</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ width: '100%', height: '300px', marginTop: '1rem' }}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 24]} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip
                formatter={(value: any, name: any) => [`${value} locations`, name]}
                contentStyle={{ borderRadius: '6px', fontSize: '13px' }}
              />
              <Legend wrapperStyle={{ fontSize: '13px' }} />
              <Bar dataKey="Occupied" stackId="capacity" fill="#ef4444" name="Occupied Storage" />
              <Bar dataKey="Free" stackId="capacity" fill="#10b981" name="Free Capacity" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
