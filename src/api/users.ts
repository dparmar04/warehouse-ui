import { apiClient } from './client';
import { User, UserRole } from '../types';

export interface CreateUserData {
  username: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserData {
  role?: UserRole;
  is_active?: boolean;
}

export const usersApi = {
  getUsers: async (): Promise<User[]> => {
    const res = await apiClient.get<User[]>('/api/users/');
    return res.data;
  },

  createUser: async (data: CreateUserData): Promise<User> => {
    const res = await apiClient.post<User>('/api/users/', data);
    return res.data;
  },

  updateUser: async (id: number, data: UpdateUserData): Promise<User> => {
    const res = await apiClient.patch<User>(`/api/users/${id}/`, data);
    return res.data;
  },

  removeAccess: async (id: number): Promise<{ detail: string }> => {
    const res = await apiClient.delete<{ detail: string }>(`/api/users/${id}/`);
    return res.data;
  },

  setPassword: async (id: number, password: string): Promise<{ detail: string }> => {
    const res = await apiClient.post<{ detail: string }>(`/api/users/${id}/set-password/`, {
      password,
    });
    return res.data;
  },
};
