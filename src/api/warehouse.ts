import { apiClient } from './client';
import {
  LocationCell,
  PalletDetail,
  ShuttleInfo,
  DashboardSummary,
  DashboardHistoryResponse,
  StockMovement,
} from '../types';

export interface LoadPalletPayload {
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  destination: string;
}

export const warehouseApi = {
  getMap: async (): Promise<LocationCell[]> => {
    const res = await apiClient.get<LocationCell[]>('/api/warehouse/map/');
    return res.data;
  },

  getPalletById: async (id: number): Promise<PalletDetail> => {
    const res = await apiClient.get<PalletDetail>(`/api/warehouse/pallets/${id}/`);
    return res.data;
  },

  getPalletByLocation: async (code: string): Promise<PalletDetail> => {
    const res = await apiClient.get<PalletDetail>(`/api/warehouse/locations/${code}/pallet/`);
    return res.data;
  },

  loadPallet: async (payload: LoadPalletPayload): Promise<{ message: string; pallet: PalletDetail }> => {
    const res = await apiClient.post<{ message: string; pallet: PalletDetail }>('/api/warehouse/load/', payload);
    return res.data;
  },

  unloadPallet: async (location: string): Promise<{ message: string; pallet: PalletDetail }> => {
    const res = await apiClient.post<{ message: string; pallet: PalletDetail }>('/api/warehouse/unload/', {
      location,
    });
    return res.data;
  },

  getShuttle: async (): Promise<ShuttleInfo> => {
    const res = await apiClient.get<ShuttleInfo>('/api/warehouse/shuttle/');
    return res.data;
  },

  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const res = await apiClient.get<DashboardSummary>('/api/dashboard/summary/');
    return res.data;
  },

  getDashboardHistory: async (): Promise<DashboardHistoryResponse> => {
    const res = await apiClient.get<DashboardHistoryResponse>('/api/dashboard/history/');
    return res.data;
  },

  getDashboardPallets: async (params?: { search?: string; status?: string }): Promise<PalletDetail[]> => {
    const res = await apiClient.get<PalletDetail[]>('/api/dashboard/pallets/', { params });
    return res.data;
  },

  getDashboardMovements: async (): Promise<StockMovement[]> => {
    const res = await apiClient.get<StockMovement[]>('/api/dashboard/movements/');
    return res.data;
  },
};
