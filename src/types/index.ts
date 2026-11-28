export type UserRole = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  is_active: boolean;
  date_joined?: string;
  last_login?: string;
}

export interface PalletSummary {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  loaded_at: string;
  loaded_by_username: string | null;
}

export interface LocationCell {
  id: number;
  code: string;
  row: number;
  col: string;
  is_transfer_point: boolean;
  is_occupied: boolean;
  pallet: PalletSummary | null;
}

export interface PalletDetail {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  status: 'IN_STOCK' | 'REMOVED';
  location_code: string | null;
  loaded_at: string;
  unloaded_at: string | null;
  loaded_by_username: string | null;
  unloaded_by_username: string | null;
}

export interface ShuttleInfo {
  id: number;
  identifier: string;
  status: 'IDLE' | 'IN_TRANSIT' | 'MAINTENANCE';
  battery_percent: number;
  updated_at: string;
}

export interface DashboardSummary {
  total_storage_locations: number;
  occupied_count: number;
  free_count: number;
  occupancy_rate: number;
}

export interface DayOccupancyHistory {
  date: string;
  display_date: string;
  occupied: number;
  free: number;
  is_live: boolean;
}

export interface DashboardHistoryResponse {
  total_storage_locations: number;
  history: DayOccupancyHistory[];
  definition: string;
}

export interface StockMovement {
  id: number;
  movement_type: 'LOAD' | 'UNLOAD';
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  location_code: string;
  user_username: string | null;
  timestamp: string;
}

export interface ApiErrorResponse {
  code: string;
  detail: string;
  fields?: Record<string, string[]>;
}
